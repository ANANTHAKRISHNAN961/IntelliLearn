from django.urls import path
from . import views

urlpatterns = [
    # Categories
    path('categories/', views.CategoryListView.as_view(), name='category-list'),
    
    # Courses
    path('', views.CourseListView.as_view(), name='course-list'),
    path('<int:pk>/', views.CourseDetailView.as_view(), name='course-detail'),
    path('<int:course_id>/enroll/', views.enroll_course, name='enroll-course'),
    path('<int:course_id>/reviews/', views.CourseReviewListCreateView.as_view(), name='course-reviews'),
    
    # User enrollments
    path('my-courses/', views.UserEnrollmentsView.as_view(), name='user-enrollments'),
    
    # Lessons
    path('lessons/<int:pk>/', views.LessonDetailView.as_view(), name='lesson-detail'),
    path('lessons/<int:lesson_id>/complete/', views.complete_lesson, name='complete-lesson'),
    
    # Quizzes
    path('quizzes/<int:pk>/', views.QuizDetailView.as_view(), name='quiz-detail'),
    path('quizzes/<int:quiz_id>/submit/', views.submit_quiz, name='submit-quiz'),
]