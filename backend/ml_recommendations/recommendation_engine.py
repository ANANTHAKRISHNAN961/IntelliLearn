import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from django.db.models import Q, Count, Avg
from django.utils import timezone
from datetime import timedelta
import json
import pickle

from .models import (
    LearningBehavior, StudySession, UserLearningPattern, 
    PersonalizedRecommendation, SkillAssessment, MLModelMetrics
)
from courses.models import Course, Enrollment, LessonProgress, QuizAttempt
from users.models import User

class RecommendationEngine:
    def __init__(self):
        self.content_vectorizer = TfidfVectorizer(max_features=1000, stop_words='english')
        self.model = RandomForestClassifier(n_estimators=100, random_state=42)
        
    def analyze_user_behavior(self, user):
        """Analyze user learning behavior patterns"""
        behaviors = LearningBehavior.objects.filter(user=user).order_by('-timestamp')
        
        if not behaviors.exists():
            return self._create_default_pattern(user)
        
        # Analyze content type preferences
        content_preferences = {}
        for behavior in behaviors:
            activity_type = behavior.activity_type
            content_preferences[activity_type] = content_preferences.get(activity_type, 0) + 1
        
        # Analyze study time patterns
        study_times = []
        for behavior in behaviors:
            hour = behavior.timestamp.hour
            if 6 <= hour < 12:
                study_times.append('morning')
            elif 12 <= hour < 18:
                study_times.append('afternoon')
            else:
                study_times.append('evening')
        
        best_time = max(set(study_times), key=study_times.count) if study_times else 'morning'
        
        # Analyze session durations
        sessions = StudySession.objects.filter(user=user)
        avg_duration = sessions.aggregate(avg=Avg('duration_minutes'))['avg'] or 30
        
        # Update or create learning pattern
        pattern, created = UserLearningPattern.objects.get_or_create(user=user)
        pattern.preferred_content_types = list(content_preferences.keys())[:3]
        pattern.best_performance_time = best_time
        pattern.optimal_session_duration = int(avg_duration)
        pattern.save()
        
        return pattern
    
    def _create_default_pattern(self, user):
        """Create default learning pattern for new users"""
        pattern, created = UserLearningPattern.objects.get_or_create(
            user=user,
            defaults={
                'preferred_content_types': ['video', 'text'],
                'best_performance_time': 'morning',
                'optimal_session_duration': 30,
                'learning_pace': 'moderate'
            }
        )
        return pattern
    
    def content_based_recommendations(self, user, limit=5):
        """Generate content-based recommendations"""
        # Get user's completed courses
        completed_courses = Course.objects.filter(
            enrollments__student=user,
            enrollments__progress_percentage__gte=80
        )
        
        if not completed_courses.exists():
            # For new users, recommend popular courses
            return Course.objects.filter(
                is_published=True
            ).annotate(
                enrollment_count=Count('enrollments')
            ).order_by('-enrollment_count')[:limit]
        
        # Create content vectors for courses
        all_courses = Course.objects.filter(is_published=True)
        course_texts = []
        course_ids = []
        
        for course in all_courses:
            text = f"{course.title} {course.description} {' '.join(course.tags)} {course.category.name if course.category else ''}"
            course_texts.append(text)
            course_ids.append(course.id)
        
        if not course_texts:
            return Course.objects.none()
        
        # Vectorize course content
        tfidf_matrix = self.content_vectorizer.fit_transform(course_texts)
        
        # Get user profile vector based on completed courses
        user_completed_indices = []
        for course in completed_courses:
            try:
                idx = course_ids.index(course.id)
                user_completed_indices.append(idx)
            except ValueError:
                continue
        
        if not user_completed_indices:
            return Course.objects.none()
        
        # Calculate user profile as average of completed courses
        user_profile = np.mean(tfidf_matrix[user_completed_indices], axis=0)
        
        # Calculate similarities
        similarities = cosine_similarity(user_profile, tfidf_matrix).flatten()
        
        # Get top recommendations (excluding already enrolled courses)
        enrolled_course_ids = Enrollment.objects.filter(
            student=user, is_active=True
        ).values_list('course_id', flat=True)
        
        recommendations = []
        for idx in similarities.argsort()[::-1]:
            course_id = course_ids[idx]
            if course_id not in enrolled_course_ids and len(recommendations) < limit:
                recommendations.append(course_id)
        
        return Course.objects.filter(id__in=recommendations)
    
    def collaborative_filtering_recommendations(self, user, limit=5):
        """Generate collaborative filtering recommendations"""
        # Find users with similar learning patterns
        user_enrollments = set(
            Enrollment.objects.filter(student=user).values_list('course_id', flat=True)
        )
        
        if len(user_enrollments) < 2:
            return Course.objects.none()
        
        similar_users = []
        for other_user in User.objects.exclude(id=user.id):
            other_enrollments = set(
                Enrollment.objects.filter(student=other_user).values_list('course_id', flat=True)
            )
            
            if len(other_enrollments) >= 2:
                # Calculate Jaccard similarity
                intersection = len(user_enrollments.intersection(other_enrollments))
                union = len(user_enrollments.union(other_enrollments))
                similarity = intersection / union if union > 0 else 0
                
                if similarity > 0.3:  # Threshold for similarity
                    similar_users.append((other_user.id, similarity))
        
        # Sort by similarity
        similar_users.sort(key=lambda x: x[1], reverse=True)
        similar_user_ids = [uid for uid, _ in similar_users[:10]]  # Top 10 similar users
        
        # Get courses that similar users enrolled in but current user hasn't
        recommended_course_ids = Enrollment.objects.filter(
            student_id__in=similar_user_ids
        ).exclude(
            course_id__in=user_enrollments
        ).values_list('course_id', flat=True).distinct()[:limit]
        
        return Course.objects.filter(id__in=recommended_course_ids, is_published=True)
    
    def performance_based_recommendations(self, user, limit=3):
        """Recommend courses to improve weak areas"""
        # Analyze quiz performance to identify weak areas
        quiz_attempts = QuizAttempt.objects.filter(student=user)
        
        if not quiz_attempts.exists():
            return Course.objects.none()
        
        # Find subjects where user scored below 70%
        weak_areas = []
        for attempt in quiz_attempts.filter(score__lt=70):
            course = attempt.quiz.course
            if course.category:
                weak_areas.append(course.category.name)
        
        if not weak_areas:
            return Course.objects.none()
        
        # Count weak areas
        from collections import Counter
        weak_area_counts = Counter(weak_areas)
        top_weak_areas = [area for area, _ in weak_area_counts.most_common(3)]
        
        # Recommend beginner/intermediate courses in weak areas
        return Course.objects.filter(
            category__name__in=top_weak_areas,
            difficulty_level__in=['beginner', 'intermediate'],
            is_published=True
        ).exclude(
            enrollments__student=user
        )[:limit]
    
    def generate_personalized_recommendations(self, user):
        """Generate comprehensive personalized recommendations"""
        recommendations = []
        
        # Clear old recommendations
        PersonalizedRecommendation.objects.filter(
            user=user,
            created_at__lt=timezone.now() - timedelta(days=7)
        ).delete()
        
        # Content-based recommendations
        content_recs = self.content_based_recommendations(user, 3)
        for course in content_recs:
            PersonalizedRecommendation.objects.create(
                user=user,
                recommendation_type='course',
                course=course,
                title=f"Recommended: {course.title}",
                description=f"Based on your learning history in {course.category.name if course.category else 'similar topics'}",
                confidence_score=0.8,
                reasoning="Content-based filtering based on your completed courses"
            )
        
        # Collaborative filtering recommendations
        collab_recs = self.collaborative_filtering_recommendations(user, 2)
        for course in collab_recs:
            PersonalizedRecommendation.objects.create(
                user=user,
                recommendation_type='course',
                course=course,
                title=f"Popular choice: {course.title}",
                description="Students with similar interests also enrolled in this course",
                confidence_score=0.7,
                reasoning="Collaborative filtering based on similar user preferences"
            )
        
        # Performance-based recommendations
        performance_recs = self.performance_based_recommendations(user, 2)
        for course in performance_recs:
            PersonalizedRecommendation.objects.create(
                user=user,
                recommendation_type='skill_gap',
                course=course,
                title=f"Improve skills: {course.title}",
                description=f"Strengthen your knowledge in {course.category.name if course.category else 'this area'}",
                confidence_score=0.9,
                reasoning="Based on quiz performance analysis"
            )
        
        return PersonalizedRecommendation.objects.filter(user=user, is_active=True)
    
    def predict_next_lesson(self, user, course):
        """Predict the next best lesson for a user in a course"""
        try:
            enrollment = Enrollment.objects.get(student=user, course=course)
        except Enrollment.DoesNotExist:
            return None
        
        # Get incomplete lessons
        incomplete_lessons = LessonProgress.objects.filter(
            enrollment=enrollment,
            is_completed=False
        ).select_related('lesson__module').order_by('lesson__module__order', 'lesson__order')
        
        if not incomplete_lessons.exists():
            return None
        
        # Analyze user's learning pattern
        pattern = self.analyze_user_behavior(user)
        
        # Find the next lesson matching user preferences
        for progress in incomplete_lessons:
            lesson = progress.lesson
            if lesson.lesson_type in pattern.preferred_content_types:
                return lesson
        
        # If no preference match, return the next lesson in order
        return incomplete_lessons.first().lesson
    
    def update_learning_metrics(self, user, course, performance_score):
        """Update user learning metrics based on performance"""
        # Record learning behavior
        LearningBehavior.objects.create(
            user=user,
            activity_type='lesson_view',
            course=course,
            session_duration_minutes=30,  # Default session
            interaction_data={'performance_score': performance_score}
        )
        
        # Update skill assessment
        if course.category:
            skill, created = SkillAssessment.objects.get_or_create(
                user=user,
                skill_name=course.category.name,
                defaults={'current_level': performance_score}
            )
            
            if not created:
                # Update skill level with weighted average
                skill.current_level = (skill.current_level * 0.7) + (performance_score * 0.3)
                skill.save()

# Singleton instance
recommendation_engine = RecommendationEngine()