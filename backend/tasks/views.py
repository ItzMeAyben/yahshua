from django.shortcuts import get_object_or_404
from rest_framework import status, viewsets
from rest_framework.response import Response

from .models import Task
from .serializers import TaskSerializer


class TaskViewSet(viewsets.ViewSet):
    """CRUD for tasks using a plain ViewSet (per spec, not ModelViewSet)."""

    def list(self, request):
        tasks = Task.objects.all()
        return Response(TaskSerializer(tasks, many=True).data)

    def create(self, request):
        serializer = TaskSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    def retrieve(self, request, pk=None):
        task = get_object_or_404(Task, pk=pk)
        return Response(TaskSerializer(task).data)

    def update(self, request, pk=None):
        """PUT — update title & description only."""
        task = get_object_or_404(Task, pk=pk)
        serializer = TaskSerializer(task, data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def partial_update(self, request, pk=None):
        """PATCH — toggle completed status only. Body is ignored except an
        optional explicit {"completed": bool} override."""
        task = get_object_or_404(Task, pk=pk)
        task.completed = bool(request.data.get("completed", not task.completed))
        task.save(update_fields=["completed"])
        return Response(TaskSerializer(task).data)

    def destroy(self, request, pk=None):
        task = get_object_or_404(Task, pk=pk)
        task.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
