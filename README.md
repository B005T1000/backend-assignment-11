# Urban Flora Exchange API

A community-driven API for plant enthusiasts to swap cuttings.

## Getting Started
1. `npm install`
2. `npm run db:setup`
3. `npm run db:seed`
4. `npm start`

## API Endpoints
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | /api/plants | Get all listings |
| POST | /api/plants | Create new listing |
| PUT | /api/plants/:id | Update a listing |
| DELETE | /api/plants/:id | Remove a listing |

## Testing
Run `npm test` to execute the Jest/Supertest suite.