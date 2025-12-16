package main

import (
	"log"
	"os"

	"github.com/apisadayookongdee/purrpose2/backend/handlers"
	"github.com/apisadayookongdee/purrpose2/backend/middleware"
	"github.com/apisadayookongdee/purrpose2/backend/models"
	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/joho/godotenv"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

func main() {
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found")
	}

	dsn := os.Getenv("DB_DSN")
	if dsn == "" {
		log.Fatal("DB_DSN environment variable not set")
	}

	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatal("Failed to connect to database:", err)
	}

	// Auto Migrate
	err = db.AutoMigrate(&models.User{}, &models.Task{}, &models.Tag{})
	if err != nil {
		log.Fatal("Failed to migrate database:", err)
	}

	// Handlers
	authHandler := &handlers.AuthHandler{DB: db}
	taskHandler := &handlers.TaskHandler{DB: db}
	tagHandler := &handlers.TagHandler{DB: db}

	app := fiber.New()
	app.Use(cors.New())

	api := app.Group("/api")

	// Auth
	auth := api.Group("/auth")
	auth.Post("/register", authHandler.Register)
	auth.Post("/login", authHandler.Login)

	// Protected routes
	api.Use(middleware.Protected())

	// Tasks
	tasks := api.Group("/tasks")
	tasks.Get("/", taskHandler.GetTasks)
	tasks.Post("/", taskHandler.CreateTask)
	tasks.Put("/:id", taskHandler.UpdateTask)
	tasks.Delete("/:id", taskHandler.DeleteTask)

	// Tags
	tags := api.Group("/tags")
	tags.Get("/", tagHandler.GetTags)
	tags.Post("/", tagHandler.CreateTag)
	tags.Delete("/:id", tagHandler.DeleteTag)

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	log.Fatal(app.Listen(":" + port))
}
