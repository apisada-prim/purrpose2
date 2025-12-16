.PHONY: setup run-frontend run-backend run

setup:
	cd frontend && npm install
	cd backend && go mod tidy

run-frontend:
	cd frontend && npm run dev

run-backend:
	cd backend && go run main.go

# Run everything: BE+DB (Docker) and FE (Local) in parallel
run:
	make -j2 docker-up run-frontend

docker-up:
	docker-compose up --build

# Reset DB (Wipe data) and restart BE+DB
reset-db:
	docker-compose down -v
	make docker-up
