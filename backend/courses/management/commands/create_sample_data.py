from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from courses.models import Category, Course, Module, Lesson, Quiz, Question
from ml_recommendations.models import UserLearningPattern

User = get_user_model()

class Command(BaseCommand):
    help = 'Create sample data for the LMS'

    def handle(self, *args, **options):
        self.stdout.write('Creating sample data...')

        # Create categories
        categories_data = [
            {'name': 'Programming', 'description': 'Learn programming languages and software development', 'icon': 'fas fa-code'},
            {'name': 'Data Science', 'description': 'Master data analysis, machine learning, and AI', 'icon': 'fas fa-chart-line'},
            {'name': 'Web Development', 'description': 'Build modern web applications and websites', 'icon': 'fas fa-globe'},
            {'name': 'Mobile Development', 'description': 'Create mobile apps for iOS and Android', 'icon': 'fas fa-mobile-alt'},
            {'name': 'Design', 'description': 'UI/UX design and graphic design fundamentals', 'icon': 'fas fa-palette'},
        ]

        categories = {}
        for cat_data in categories_data:
            category, created = Category.objects.get_or_create(
                name=cat_data['name'],
                defaults={
                    'description': cat_data['description'],
                    'icon': cat_data['icon']
                }
            )
            categories[cat_data['name']] = category
            if created:
                self.stdout.write(f'Created category: {category.name}')

        # Create instructor users
        instructor1, created = User.objects.get_or_create(
            username='instructor1',
            defaults={
                'email': 'instructor1@intellilearn.com',
                'first_name': 'John',
                'last_name': 'Smith',
                'user_type': 'instructor'
            }
        )
        if created:
            instructor1.set_password('instructor123')
            instructor1.save()
            self.stdout.write('Created instructor: John Smith')

        instructor2, created = User.objects.get_or_create(
            username='instructor2',
            defaults={
                'email': 'instructor2@intellilearn.com',
                'first_name': 'Sarah',
                'last_name': 'Johnson',
                'user_type': 'instructor'
            }
        )
        if created:
            instructor2.set_password('instructor123')
            instructor2.save()
            self.stdout.write('Created instructor: Sarah Johnson')

        # Create sample courses
        courses_data = [
            {
                'title': 'Python Programming Fundamentals',
                'description': 'Learn Python programming from scratch with hands-on projects and real-world examples.',
                'instructor': instructor1,
                'category': categories['Programming'],
                'difficulty_level': 'beginner',
                'estimated_duration': 40,
                'price': 99.99,
                'prerequisites': 'Basic computer skills',
                'learning_objectives': [
                    'Understand Python syntax and data types',
                    'Write functions and classes',
                    'Handle files and exceptions',
                    'Build small projects'
                ],
                'tags': ['python', 'programming', 'beginner', 'coding']
            },
            {
                'title': 'Data Science with Python',
                'description': 'Master data analysis, visualization, and machine learning using Python libraries.',
                'instructor': instructor2,
                'category': categories['Data Science'],
                'difficulty_level': 'intermediate',
                'estimated_duration': 60,
                'price': 149.99,
                'prerequisites': 'Basic Python knowledge',
                'learning_objectives': [
                    'Use pandas and numpy for data manipulation',
                    'Create visualizations with matplotlib',
                    'Build machine learning models',
                    'Analyze real datasets'
                ],
                'tags': ['python', 'data-science', 'machine-learning', 'pandas']
            },
            {
                'title': 'React.js Complete Guide',
                'description': 'Build modern web applications with React.js, hooks, and best practices.',
                'instructor': instructor1,
                'category': categories['Web Development'],
                'difficulty_level': 'intermediate',
                'estimated_duration': 50,
                'price': 129.99,
                'prerequisites': 'HTML, CSS, JavaScript basics',
                'learning_objectives': [
                    'Master React components and JSX',
                    'Use hooks for state management',
                    'Build responsive UIs',
                    'Deploy React applications'
                ],
                'tags': ['react', 'javascript', 'web-development', 'frontend']
            },
            {
                'title': 'UI/UX Design Principles',
                'description': 'Learn design thinking, user research, and create beautiful user interfaces.',
                'instructor': instructor2,
                'category': categories['Design'],
                'difficulty_level': 'beginner',
                'estimated_duration': 35,
                'price': 79.99,
                'prerequisites': 'None',
                'learning_objectives': [
                    'Understand design principles',
                    'Conduct user research',
                    'Create wireframes and prototypes',
                    'Design accessible interfaces'
                ],
                'tags': ['design', 'ui', 'ux', 'prototyping']
            }
        ]

        for course_data in courses_data:
            course, created = Course.objects.get_or_create(
                title=course_data['title'],
                defaults={
                    **course_data,
                    'is_published': True
                }
            )
            if created:
                self.stdout.write(f'Created course: {course.title}')

                # Create modules for each course
                modules_data = [
                    {'title': 'Introduction and Setup', 'description': 'Getting started with the course'},
                    {'title': 'Core Concepts', 'description': 'Learning the fundamentals'},
                    {'title': 'Practical Applications', 'description': 'Hands-on projects and exercises'},
                    {'title': 'Advanced Topics', 'description': 'Deep dive into advanced concepts'}
                ]

                for idx, module_data in enumerate(modules_data, 1):
                    module = Module.objects.create(
                        course=course,
                        title=module_data['title'],
                        description=module_data['description'],
                        order=idx
                    )

                    # Create lessons for each module
                    lesson_types = ['video', 'text', 'interactive']
                    for lesson_idx in range(1, 4):  # 3 lessons per module
                        lesson = Lesson.objects.create(
                            module=module,
                            title=f'Lesson {lesson_idx}: {module_data["title"]} Part {lesson_idx}',
                            content=f'This is the content for {module_data["title"]} - Part {lesson_idx}. Here you will learn important concepts and practical skills.',
                            lesson_type=lesson_types[(lesson_idx - 1) % len(lesson_types)],
                            duration_minutes=20 + (lesson_idx * 5),
                            order=lesson_idx
                        )

                        # Create a quiz for the last lesson of each module
                        if lesson_idx == 3:
                            quiz = Quiz.objects.create(
                                lesson=lesson,
                                course=course,
                                title=f'{module_data["title"]} Quiz',
                                description=f'Test your knowledge of {module_data["title"]}',
                                time_limit_minutes=15,
                                passing_score=70
                            )

                            # Create sample questions
                            questions_data = [
                                {
                                    'question_text': f'What is the main concept covered in {module_data["title"]}?',
                                    'question_type': 'multiple_choice',
                                    'options': ['Option A', 'Option B', 'Option C', 'Option D'],
                                    'correct_answer': 'Option A'
                                },
                                {
                                    'question_text': f'True or False: {module_data["title"]} is essential for this course.',
                                    'question_type': 'true_false',
                                    'options': ['True', 'False'],
                                    'correct_answer': 'True'
                                }
                            ]

                            for q_idx, q_data in enumerate(questions_data, 1):
                                Question.objects.create(
                                    quiz=quiz,
                                    question_text=q_data['question_text'],
                                    question_type=q_data['question_type'],
                                    options=q_data['options'],
                                    correct_answer=q_data['correct_answer'],
                                    points=5,
                                    order=q_idx
                                )

        # Create a sample student user
        student, created = User.objects.get_or_create(
            username='student1',
            defaults={
                'email': 'student1@intellilearn.com',
                'first_name': 'Alice',
                'last_name': 'Brown',
                'user_type': 'student'
            }
        )
        if created:
            student.set_password('student123')
            student.save()
            self.stdout.write('Created student: Alice Brown')

            # Create learning pattern for the student
            UserLearningPattern.objects.create(
                user=student,
                preferred_content_types=['video', 'interactive'],
                optimal_session_duration=45,
                best_performance_time='morning',
                learning_pace='moderate',
                strength_areas=['programming', 'problem-solving'],
                improvement_areas=['design', 'communication']
            )

        self.stdout.write(self.style.SUCCESS('Successfully created sample data!'))
        self.stdout.write('You can now:')
        self.stdout.write('1. Login as admin with the credentials you created')
        self.stdout.write('2. Login as instructor1/instructor2 with password: instructor123')
        self.stdout.write('3. Login as student1 with password: student123')