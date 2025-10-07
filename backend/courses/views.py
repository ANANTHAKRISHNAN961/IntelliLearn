from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.db.models import Q, Count, Sum
from django.utils import timezone
from .models import (
    Category, Course, Module, Lesson, Quiz, Question,
    Enrollment, LessonProgress, QuizAttempt, CourseReview
)
from .serializers import (
    CategorySerializer, CourseListSerializer, CourseDetailSerializer,
    ModuleSerializer, LessonSerializer, QuizSerializer, QuestionSerializer,
    EnrollmentSerializer, LessonProgressSerializer, QuizAttemptSerializer,
    CourseReviewSerializer, QuizSubmissionSerializer
)

class CategoryListView(generics.ListAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]

class CourseListView(generics.ListAPIView):
    serializer_class = CourseListSerializer
    permission_classes = [permissions.AllowAny]
    
    def get_queryset(self):
        queryset = Course.objects.filter(is_published=True)
        category = self.request.query_params.get('category', None)
        difficulty = self.request.query_params.get('difficulty', None)
        search = self.request.query_params.get('search', None)
        
        if category:
            queryset = queryset.filter(category__name__icontains=category)
        if difficulty:
            queryset = queryset.filter(difficulty_level=difficulty)
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) | 
                Q(description__icontains=search) |
                Q(tags__icontains=search)
            )
        
        return queryset.order_by('-created_at')

class CourseDetailView(generics.RetrieveAPIView):
    queryset = Course.objects.filter(is_published=True)
    serializer_class = CourseDetailSerializer
    permission_classes = [permissions.AllowAny]

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def enroll_course(request, course_id):
    course = get_object_or_404(Course, id=course_id, is_published=True)
    
    enrollment, created = Enrollment.objects.get_or_create(
        student=request.user,
        course=course,
        defaults={'is_active': True}
    )
    
    if created:
        # Create lesson progress entries for all lessons
        for module in course.modules.filter(is_published=True):
            for lesson in module.lessons.all():
                LessonProgress.objects.create(
                    enrollment=enrollment,
                    lesson=lesson
                )
        
        return Response({
            'message': 'Successfully enrolled in course',
            'enrollment': EnrollmentSerializer(enrollment).data
        }, status=status.HTTP_201_CREATED)
    else:
        return Response({
            'message': 'Already enrolled in this course'
        }, status=status.HTTP_200_OK)

class UserEnrollmentsView(generics.ListAPIView):
    serializer_class = EnrollmentSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return Enrollment.objects.filter(
            student=self.request.user,
            is_active=True
        ).order_by('-enrolled_at')

class LessonDetailView(generics.RetrieveAPIView):
    queryset = Lesson.objects.all()
    serializer_class = LessonSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def retrieve(self, request, *args, **kwargs):
        lesson = self.get_object()
        
        # Check if user is enrolled in the course
        enrollment = get_object_or_404(
            Enrollment,
            student=request.user,
            course=lesson.module.course,
            is_active=True
        )
        
        # Update lesson progress
        progress, created = LessonProgress.objects.get_or_create(
            enrollment=enrollment,
            lesson=lesson
        )
        progress.last_accessed = timezone.now()
        progress.save()
        
        serializer = self.get_serializer(lesson)
        return Response(serializer.data)

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def complete_lesson(request, lesson_id):
    lesson = get_object_or_404(Lesson, id=lesson_id)
    enrollment = get_object_or_404(
        Enrollment,
        student=request.user,
        course=lesson.module.course,
        is_active=True
    )
    
    progress, created = LessonProgress.objects.get_or_create(
        enrollment=enrollment,
        lesson=lesson
    )
    
    if not progress.is_completed:
        progress.is_completed = True
        progress.completion_date = timezone.now()
        progress.time_spent_minutes = request.data.get('time_spent', 0)
        progress.save()
        
        # Update enrollment progress
        total_lessons = lesson.module.course.modules.filter(
            is_published=True
        ).aggregate(
            total=Count('lessons')
        )['total']
        
        completed_lessons = LessonProgress.objects.filter(
            enrollment=enrollment,
            is_completed=True
        ).count()
        
        enrollment.progress_percentage = (completed_lessons / total_lessons) * 100
        enrollment.save()
    
    return Response({
        'message': 'Lesson completed successfully',
        'progress': LessonProgressSerializer(progress).data
    })

class QuizDetailView(generics.RetrieveAPIView):
    queryset = Quiz.objects.filter(is_published=True)
    serializer_class = QuizSerializer
    permission_classes = [permissions.IsAuthenticated]

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def submit_quiz(request, quiz_id):
    quiz = get_object_or_404(Quiz, id=quiz_id, is_published=True)
    serializer = QuizSubmissionSerializer(data=request.data)
    
    if serializer.is_valid():
        answers = serializer.validated_data['answers']
        
        # Check attempt limit
        user_attempts = QuizAttempt.objects.filter(
            student=request.user,
            quiz=quiz
        ).count()
        
        if user_attempts >= quiz.max_attempts:
            return Response({
                'error': 'Maximum attempts reached'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Calculate score
        total_points = quiz.questions.aggregate(
            total=Sum('points')
        )['total'] or 0
        
        earned_points = 0
        for question_id, answer in answers.items():
            try:
                question = quiz.questions.get(id=question_id)
                if question.correct_answer.strip().lower() == str(answer).strip().lower():
                    earned_points += question.points
            except Question.DoesNotExist:
                continue
        
        score = (earned_points / total_points * 100) if total_points > 0 else 0
        is_passed = score >= quiz.passing_score
        
        attempt = QuizAttempt.objects.create(
            student=request.user,
            quiz=quiz,
            score=score,
            answers=answers,
            completed_at=timezone.now(),
            is_passed=is_passed
        )
        
        return Response({
            'score': score,
            'is_passed': is_passed,
            'attempt': QuizAttemptSerializer(attempt).data
        })
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class CourseReviewListCreateView(generics.ListCreateAPIView):
    serializer_class = CourseReviewSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        course_id = self.kwargs['course_id']
        return CourseReview.objects.filter(course_id=course_id)
    
    def perform_create(self, serializer):
        course_id = self.kwargs['course_id']
        serializer.save(
            student=self.request.user,
            course_id=course_id
        )
