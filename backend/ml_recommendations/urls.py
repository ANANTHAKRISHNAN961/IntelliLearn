from django.urls import path
from . import views

urlpatterns = [
    # Recommendations
    path('recommendations/', views.UserRecommendationsView.as_view(), name='user-recommendations'),
    path('recommendations/generate/', views.generate_recommendations, name='generate-recommendations'),
    path('recommendations/<int:recommendation_id>/click/', views.mark_recommendation_clicked, name='mark-recommendation-clicked'),
    path('courses/<int:course_id>/next-lesson/', views.next_lesson_recommendation, name='next-lesson-recommendation'),
    
    # Learning patterns and behavior
    path('learning-pattern/', views.UserLearningPatternView.as_view(), name='learning-pattern'),
    path('behavior/', views.record_learning_behavior, name='record-behavior'),
    
    # Study sessions
    path('sessions/start/', views.start_study_session, name='start-session'),
    path('sessions/<int:session_id>/end/', views.end_study_session, name='end-session'),
    
    # Analytics
    path('skills/', views.UserSkillAssessmentView.as_view(), name='skill-assessment'),
    path('analytics/', views.learning_analytics, name='learning-analytics'),
]