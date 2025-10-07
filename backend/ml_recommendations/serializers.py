from rest_framework import serializers
from .models import (
    LearningBehavior, StudySession, UserLearningPattern,
    PersonalizedRecommendation, SkillAssessment, MLModelMetrics
)
from courses.serializers import CourseListSerializer, LessonSerializer

class LearningBehaviorSerializer(serializers.ModelSerializer):
    class Meta:
        model = LearningBehavior
        fields = '__all__'
        read_only_fields = ('user', 'timestamp')

class StudySessionSerializer(serializers.ModelSerializer):
    course_title = serializers.CharField(source='course.title', read_only=True)
    
    class Meta:
        model = StudySession
        fields = '__all__'
        read_only_fields = ('user',)

class UserLearningPatternSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserLearningPattern
        fields = '__all__'
        read_only_fields = ('user', 'last_updated')

class PersonalizedRecommendationSerializer(serializers.ModelSerializer):
    course = CourseListSerializer(read_only=True)
    lesson = LessonSerializer(read_only=True)
    
    class Meta:
        model = PersonalizedRecommendation
        fields = '__all__'
        read_only_fields = ('user', 'created_at')

class SkillAssessmentSerializer(serializers.ModelSerializer):
    courses_contributing = CourseListSerializer(many=True, read_only=True)
    
    class Meta:
        model = SkillAssessment
        fields = '__all__'
        read_only_fields = ('user', 'assessment_date')

class MLModelMetricsSerializer(serializers.ModelSerializer):
    class Meta:
        model = MLModelMetrics
        fields = '__all__'