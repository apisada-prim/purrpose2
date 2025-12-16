package handlers

import (
	"github.com/apisadayookongdee/purrpose2/backend/models"
	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

type TagHandler struct {
	DB *gorm.DB
}

func (h *TagHandler) GetTags(c *fiber.Ctx) error {
	userID := c.Locals("user_id").(float64)
	var tags []models.Tag

	if result := h.DB.Where("user_id = ?", uint(userID)).Find(&tags); result.Error != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Could not fetch tags"})
	}

	return c.JSON(tags)
}

func (h *TagHandler) CreateTag(c *fiber.Ctx) error {
	userID := c.Locals("user_id").(float64)
	var input struct {
		Name  string `json:"name"`
		Color string `json:"color"`
	}

	if err := c.BodyParser(&input); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid input"})
	}

	// Check limit
	var count int64
	h.DB.Model(&models.Tag{}).Where("user_id = ?", uint(userID)).Count(&count)
	if count >= 3 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Tag limit reached (max 3)"})
	}

	tag := models.Tag{
		Name:   input.Name,
		Color:  input.Color,
		UserID: uint(userID),
	}

	if result := h.DB.Create(&tag); result.Error != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Could not create tag"})
	}

	return c.Status(fiber.StatusCreated).JSON(tag)
}

func (h *TagHandler) DeleteTag(c *fiber.Ctx) error {
	userID := c.Locals("user_id").(float64)
	id := c.Params("id")

	if result := h.DB.Where("id = ? AND user_id = ?", id, uint(userID)).Delete(&models.Tag{}); result.Error != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Could not delete tag"})
	}

	return c.SendStatus(fiber.StatusNoContent)
}
