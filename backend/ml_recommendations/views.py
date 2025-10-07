from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.utils import timezone
from .models import (
    LearningBehavior, StudySession, UserLearningPattern,
    PersonalizedRecommendation, SkillAssessment
)
from .serializers import (
    LearningBehaviorSerializer, StudySessionSerializer,
    UserLearningPatternSerializer, PersonalizedRecommendationSerializer,
    SkillAssessmentSerializer
)
from .recommendation_engine import recommendation_engine
from courses.models import Course, Lesson, Enrollment

class UserRecommendationsView(generics.ListAPIView):
    serializer_class = PersonalizedRecommendationSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return PersonalizedRecommendation.objects.filter(
            user=self.request.user,
            is_active=True
        ).order_by('-confidence_score', '-created_at')

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def generate_recommendations(request):
    """Generate fresh personalized recommendations"""
    user = request.user
    recommendations = recommendation_engine.generate_personalized_recommendations(user)
    
    serializer = PersonalizedRecommendationSerializer(recommendations, many=True)
    return Response({
        'message': f'Generated {recommendations.count()} recommendations',
        'recommendations': serializer.data
    })

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def next_lesson_recommendation(request, course_id):
    """Get next recommended lesson for a course"""
    course = get_object_or_404(Course, id=course_id, is_published=True)
    
    # Check if user is enrolled
    try:
        enrollment = Enrollment.objects.get(student=request.user, course=course)
    except Enrollment.DoesNotExist:
        return Response({
            'error': 'You are not enrolled in this course'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    next_lesson = recommendation_engine.predict_next_lesson(request.user, course)
    
    if next_lesson:
        from courses.serializers import LessonSerializer
        return Response({
            'next_lesson': LessonSerializer(next_lesson, context={'request': request}).data,
            'reasoning': 'Based on your learning preferences and progress'
        })
    else:
        return Response({
            'message': 'All lessons completed or no lessons available'
        })

class UserLearningPatternView(generics.RetrieveUpdateAPIView):
    serializer_class = UserLearningPatternSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_object(self):
        pattern, created = UserLearningPattern.objects.get_or_create(
            user=self.request.user
        )
        if created:
            # Analyze user behavior if pattern is new
            recommendation_engine.analyze_user_behavior(self.request.user)
            pattern.refresh_from_db()
        return pattern

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def record_learning_behavior(request):
    """Record user learning behavior"""
    serializer = LearningBehaviorSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save(user=request.user, timestamp=timezone.now())
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def start_study_session(request):
    """Start a new study session"""
    data = request.data.copy()
    data['user'] = request.user.id
    data['start_time'] = timezone.now()
    
    serializer = StudySessionSerializer(data=data)
    if serializer.is_valid():
        session = serializer.save(user=request.user)
        return Response(StudySessionSerializer(session).data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def end_study_session(request, session_id):
    """End a study session and update metrics"""
    try:
        session = StudySession.objects.get(id=session_id, user=request.user)
    except StudySession.DoesNotExist:
        return Response({
            'error': 'Session not found'
        }, status=status.HTTP_404_NOT_FOUND)
    
    if not session.end_time:
        session.end_time = timezone.now()
        session.duration_minutes = int((session.end_time - session.start_time).total_seconds() / 60)
        session.lessons_completed = request.data.get('lessons_completed', 0)
        session.quizzes_taken = request.data.get('quizzes_taken', 0)
        session.performance_score = request.data.get('performance_score', 0.0)
        session.save()
        
        # Update learning metrics if course provided
        if session.course:
            recommendation_engine.update_learning_metrics(
                request.user, 
                session.course, 
                session.performance_score
            )
    
    return Response(StudySessionSerializer(session).data)

class UserSkillAssessmentView(generics.ListAPIView):
    serializer_class = SkillAssessmentSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return SkillAssessment.objects.filter(user=self.request.user).order_by('-assessment_date')

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def mark_recommendation_clicked(request, recommendation_id):
    """Mark a recommendation as clicked"""
    try:
        recommendation = PersonalizedRecommendation.objects.get(
            id=recommendation_id, 
            user=request.user
        )
        recommendation.is_clicked = True
        recommendation.save()
        return Response({'message': 'Recommendation marked as clicked'})
    except PersonalizedRecommendation.DoesNotExist:
        return Response({
            'error': 'Recommendation not found'
        }, status=status.HTTP_404_NOT_FOUND)

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def learning_analytics(request):
    """Get user learning analytics"""
    user = request.user
    
    # Get recent learning behaviors
    recent_behaviors = LearningBehavior.objects.filter(
        user=user,
        timestamp__gte=timezone.now() - timezone.timedelta(days=30)
    )
    
    # Get study sessions
    study_sessions = StudySession.objects.filter(
        user=user,
        start_time__gte=timezone.now() - timezone.timedelta(days=30)
    )
    
    # Calculate metrics
    total_study_time = sum([s.duration_minutes for s in study_sessions])
    avg_session_duration = total_study_time / study_sessions.count() if study_sessions.count() > 0 else 0
    total_activities = recent_behaviors.count()
    
    # Get learning pattern
    try:
        pattern = UserLearningPattern.objects.get(user=user)
        pattern_data = UserLearningPatternSerializer(pattern).data
    except UserLearningPattern.DoesNotExist:
        pattern_data = None
    
    return Response({
        'total_study_time_minutes': total_study_time,
        'average_session_duration': avg_session_duration,
        'total_activities': total_activities,
        'study_sessions_count': study_sessions.count(),
        'learning_pattern': pattern_data,
        'recent_behaviors': LearningBehaviorSerializer(recent_behaviors[:10], many=True).data
    })
