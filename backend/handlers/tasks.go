package handlers

import (
	"time"

	"github.com/apisadayookongdee/purrpose2/backend/models"
	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

type TaskHandler struct {
	DB *gorm.DB
}

func (h *TaskHandler) GetTasks(c *fiber.Ctx) error {
	userID := c.Locals("user_id").(float64) // JWT claims are float64 by default
	var tasks []models.Task

	query := h.DB.Preload("Tags").Where("user_id = ?", uint(userID))

	// Filter by tag
	tagID := c.Query("tag_id")
	if tagID != "" {
		query = query.Joins("JOIN task_tags ON task_tags.task_id = tasks.id").Where("task_tags.tag_id = ?", tagID)
	}

	if result := query.Find(&tasks); result.Error != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Could not fetch tasks"})
	}

	return c.JSON(tasks)
}

func (h *TaskHandler) CreateTask(c *fiber.Ctx) error {
	userID := c.Locals("user_id").(float64)
	var input struct {
		Title   string     `json:"title"`
		DueDate *time.Time `json:"due_date"`
		TagIDs  []uint     `json:"tag_ids"`
	}

	if err := c.BodyParser(&input); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid input"})
	}

	// Fetch tags
	var tags []*models.Tag
	if len(input.TagIDs) > 0 {
		h.DB.Where("id IN ? AND user_id = ?", input.TagIDs, uint(userID)).Find(&tags)
	}

	task := models.Task{
		Title:   input.Title,
		DueDate: input.DueDate,
		UserID:  uint(userID),
		Tags:    tags,
		IsDone:  false,
	}

	if result := h.DB.Create(&task); result.Error != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Could not create task"})
	}

	return c.Status(fiber.StatusCreated).JSON(task)
}

func (h *TaskHandler) UpdateTask(c *fiber.Ctx) error {
	userID := c.Locals("user_id").(float64)
	id := c.Params("id")
	var task models.Task

	if result := h.DB.Where("id = ? AND user_id = ?", id, uint(userID)).First(&task); result.Error != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Task not found"})
	}

	var input struct {
		Title   string     `json:"title"`
		IsDone  *bool      `json:"is_done"`
		DueDate *time.Time `json:"due_date"`
		TagIDs  []uint     `json:"tag_ids"`
	}

	if err := c.BodyParser(&input); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid input"})
	}

	// Update fields if present
	if input.Title != "" {
		task.Title = input.Title
	}
	if input.IsDone != nil {
		task.IsDone = *input.IsDone
	}
	if input.DueDate != nil {
		task.DueDate = input.DueDate
	}
	// Handle tags update if needed
	if input.TagIDs != nil {
		var tags []*models.Tag
		h.DB.Where("id IN ? AND user_id = ?", input.TagIDs, uint(userID)).Find(&tags)
		h.DB.Model(&task).Association("Tags").Replace(tags)
	}

	h.DB.Save(&task)
	return c.JSON(task)
}

func (h *TaskHandler) DeleteTask(c *fiber.Ctx) error {
	userID := c.Locals("user_id").(float64)
	id := c.Params("id")

	if result := h.DB.Where("id = ? AND user_id = ?", id, uint(userID)).Delete(&models.Task{}); result.Error != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Could not delete task"})
	}

	return c.SendStatus(fiber.StatusNoContent)
}
