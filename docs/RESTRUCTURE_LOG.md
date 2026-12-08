# Restructure log — every file that moved

**231 files moved.** No file changed its name — only the folder it lives in.
The complete old → new mapping is below.

## Folder moves

| From | To | Files | What moved |
| --- | --- | ---: | --- |
| `(root)` | `frontend/` | 3 | .env.example, package-lock.json, package.json |
| `backend/` | `backend/src/` | 2 | app.js, realtime.js |
| `backend/` | `backend/src/seeders/` | 1 | seed.js |
| `backend/` | `backend/src/utils/` | 1 | testConnection.js |
| `backend/config/` | `backend/src/config/` | 1 | db.js |
| `backend/controllers/` | `backend/src/controllers/` | 12 | activityController.js, attendanceController.js, buyerController.js, cropController.js, equipmentController.js, expenseController.js, inventoryController.js, maintenanceController.js, orderController.js, taskController.js, userController.js, workerController.js |
| `backend/middleware/` | `backend/src/middleware/` | 3 | authMiddleware.js, errorMiddleware.js, uploadMiddleware.js |
| `backend/models/` | `backend/src/models/` | 15 | activityModel.js, associations.js, attendanceModel.js, buyerModel.js, cropModel.js, equipmentModel.js, expenseModel.js, index.js, inventoryModel.js, inventoryUsageModel.js, maintenanceModel.js, orderModel.js, taskModel.js, userModel.js, workerModel.js |
| `backend/routes/` | `backend/src/routes/` | 12 | activityRoutes.js, attendanceRoutes.js, buyerRoutes.js, cropRoutes.js, equipmentRoutes.js, expenseRoutes.js, inventoryRoutes.js, maintenanceRoutes.js, orderRoutes.js, taskRoutes.js, userRoutes.js, workerRoutes.js |
| `backend/tests/` | `backend/src/tests/` | 3 | ownership.test.js, response.test.js, usernames.test.js |
| `backend/utils/` | `backend/src/utils/` | 6 | crudFactory.js, crudRoutes.js, generateToken.js, ownership.js, response.js, usernames.js |
| `public/` | `frontend/public/` | 4 | .nojekyll, index.html, manifest.json, robots.txt |
| `scripts/` | `frontend/scripts/` | 1 | publish-pages.js |
| `src/` | `frontend/src/` | 4 | App.test.js, index.css, index.js, setupTests.js |
| `src/app/` | `frontend/src/` | 1 | App.jsx |
| `src/app/` | `frontend/src/routes/` | 1 | navigations.js |
| `src/app/assets/` | `frontend/src/assets/` | 1 | chartPalette.js |
| `src/app/assets/styles/` | `frontend/src/assets/styles/` | 1 | custom.css |
| `src/app/auth/` | `frontend/src/components/auth/` | 1 | LoginForm.js |
| `src/app/auth/` | `frontend/src/context/` | 4 | auth.test.js, AuthContext.js, authStorage.js, passwords.js |
| `src/app/auth/` | `frontend/src/routes/` | 2 | AdminRoute.js, ProtectedRoute.js |
| `src/app/components/attendance/` | `frontend/src/components/attendance/` | 2 | AttendancePanel.js, AttendanceTable.js |
| `src/app/components/buyers/` | `frontend/src/components/buyers/` | 5 | BuyerDetailsModal.js, BuyerForm.js, BuyerTable.js, CnicInput.js, ImageUpload.js |
| `src/app/components/common/` | `frontend/src/components/common/` | 15 | AppShell.js, Card.js, ConfirmModal.js, EmptyState.js, Footer.js, icons.js, Loader.js, Navbar.js, PageHeader.js, Progress.js, SearchBar.js, Sidebar.js, StatCard.js, StatusBadge.js, Toast.js |
| `src/app/components/crops/` | `frontend/src/components/crops/` | 3 | CropDetail.js, CropForm.js, CropTable.js |
| `src/app/components/dashboard/` | `frontend/src/components/dashboard/` | 7 | AlertsPanel.js, CropHealthChart.js, CropHealthList.js, CuttingSchedule.js, ForecastStrip.js, HumidityGauge.js, WeatherCard.js |
| `src/app/components/equipment/` | `frontend/src/components/equipment/` | 2 | EquipmentForm.js, EquipmentTable.js |
| `src/app/components/expenses/` | `frontend/src/components/expenses/` | 3 | ExpenseCategoryChart.js, ExpenseForm.js, ExpenseTable.js |
| `src/app/components/harvest/` | `frontend/src/components/harvest/` | 8 | HarvestChart.js, HarvestSummary.js, OrderForm.js, OrdersSummary.js, OrdersTable.js, OrderStatusChart.js, OrdersTimelineChart.js, StockProgressBar.js |
| `src/app/components/inventory/` | `frontend/src/components/inventory/` | 5 | InventoryChart.js, InventoryTable.js, ItemForm.js, UsageForm.js, UsageTable.js |
| `src/app/components/maintenance/` | `frontend/src/components/maintenance/` | 2 | ServiceForm.js, ServiceTable.js |
| `src/app/components/reports/` | `frontend/src/components/reports/` | 3 | ActivityLog.js, MonthlyReport.js, ProfitLossChart.js |
| `src/app/components/tasks/` | `frontend/src/components/tasks/` | 2 | TaskForm.js, TaskTable.js |
| `src/app/components/users/` | `frontend/src/components/users/` | 2 | RegisterUserForm.js, UserTable.js |
| `src/app/components/workers/` | `frontend/src/components/workers/` | 2 | WorkerForm.js, WorkerTable.js |
| `src/app/hooks/` | `frontend/src/hooks/` | 4 | useDebounce.js, useLocalStorage.js, useRole.js, useWeather.js |
| `src/app/redux/` | `frontend/src/services/` | 1 | realtime.js |
| `src/app/redux/` | `frontend/src/store/` | 1 | utilities.js |
| `src/app/redux/actions/` | `frontend/src/store/actions/` | 1 | index.js |
| `src/app/redux/actions/activity/` | `frontend/src/store/actions/activity/` | 1 | index.js |
| `src/app/redux/actions/attendance/` | `frontend/src/store/actions/attendance/` | 1 | index.js |
| `src/app/redux/actions/buyers/` | `frontend/src/store/actions/buyers/` | 1 | index.js |
| `src/app/redux/actions/crops/` | `frontend/src/store/actions/crops/` | 1 | index.js |
| `src/app/redux/actions/equipment/` | `frontend/src/store/actions/equipment/` | 1 | index.js |
| `src/app/redux/actions/expenses/` | `frontend/src/store/actions/expenses/` | 1 | index.js |
| `src/app/redux/actions/inventory/` | `frontend/src/store/actions/inventory/` | 1 | index.js |
| `src/app/redux/actions/maintenance/` | `frontend/src/store/actions/maintenance/` | 1 | index.js |
| `src/app/redux/actions/orders/` | `frontend/src/store/actions/orders/` | 1 | index.js |
| `src/app/redux/actions/tasks/` | `frontend/src/store/actions/tasks/` | 1 | index.js |
| `src/app/redux/actions/ui/` | `frontend/src/store/actions/ui/` | 1 | index.js |
| `src/app/redux/actions/weather/` | `frontend/src/store/actions/weather/` | 1 | index.js |
| `src/app/redux/actions/workers/` | `frontend/src/store/actions/workers/` | 1 | index.js |
| `src/app/redux/api/` | `frontend/src/services/api/` | 4 | crops.test.js, http.js, http.test.js, index.js |
| `src/app/redux/api/activity/` | `frontend/src/services/api/activity/` | 1 | index.js |
| `src/app/redux/api/attendance/` | `frontend/src/services/api/attendance/` | 1 | index.js |
| `src/app/redux/api/buyers/` | `frontend/src/services/api/buyers/` | 1 | index.js |
| `src/app/redux/api/crops/` | `frontend/src/services/api/crops/` | 1 | index.js |
| `src/app/redux/api/equipment/` | `frontend/src/services/api/equipment/` | 1 | index.js |
| `src/app/redux/api/expenses/` | `frontend/src/services/api/expenses/` | 1 | index.js |
| `src/app/redux/api/inventory/` | `frontend/src/services/api/inventory/` | 1 | index.js |
| `src/app/redux/api/maintenance/` | `frontend/src/services/api/maintenance/` | 1 | index.js |
| `src/app/redux/api/orders/` | `frontend/src/services/api/orders/` | 1 | index.js |
| `src/app/redux/api/tasks/` | `frontend/src/services/api/tasks/` | 1 | index.js |
| `src/app/redux/api/weather/` | `frontend/src/services/api/weather/` | 1 | index.js |
| `src/app/redux/api/workers/` | `frontend/src/services/api/workers/` | 1 | index.js |
| `src/app/redux/middleware/` | `frontend/src/store/middleware/` | 2 | activityLogger.js, persistMiddleware.js |
| `src/app/redux/reducers/` | `frontend/src/store/reducers/` | 3 | crops.test.js, factory.js, index.js |
| `src/app/redux/reducers/activity/` | `frontend/src/store/reducers/activity/` | 1 | index.js |
| `src/app/redux/reducers/alerts/` | `frontend/src/store/reducers/alerts/` | 1 | index.js |
| `src/app/redux/reducers/attendance/` | `frontend/src/store/reducers/attendance/` | 1 | index.js |
| `src/app/redux/reducers/buyers/` | `frontend/src/store/reducers/buyers/` | 1 | index.js |
| `src/app/redux/reducers/crops/` | `frontend/src/store/reducers/crops/` | 1 | index.js |
| `src/app/redux/reducers/equipment/` | `frontend/src/store/reducers/equipment/` | 1 | index.js |
| `src/app/redux/reducers/expenses/` | `frontend/src/store/reducers/expenses/` | 1 | index.js |
| `src/app/redux/reducers/inventory/` | `frontend/src/store/reducers/inventory/` | 1 | index.js |
| `src/app/redux/reducers/maintenance/` | `frontend/src/store/reducers/maintenance/` | 1 | index.js |
| `src/app/redux/reducers/orders/` | `frontend/src/store/reducers/orders/` | 1 | index.js |
| `src/app/redux/reducers/tasks/` | `frontend/src/store/reducers/tasks/` | 1 | index.js |
| `src/app/redux/reducers/ui/` | `frontend/src/store/reducers/ui/` | 1 | index.js |
| `src/app/redux/reducers/user/` | `frontend/src/store/reducers/user/` | 1 | index.js |
| `src/app/redux/reducers/weather/` | `frontend/src/store/reducers/weather/` | 1 | index.js |
| `src/app/redux/reducers/workers/` | `frontend/src/store/reducers/workers/` | 1 | index.js |
| `src/app/redux/selectors/` | `frontend/src/store/selectors/` | 12 | buyerSelectors.js, cropSelectors.js, entitySelectors.js, reportSelectors.js, selectAlerts.js, selectDueCrops.js, selectLowStock.js, selectProfitByCrop.js, summarySelectors.js, taskSelectors.js, weatherSelectors.js, workforceSelectors.js |
| `src/app/redux/store/` | `frontend/src/store/` | 1 | index.js |
| `src/app/utils/` | `frontend/src/utils/` | 4 | exportCsv.js, formatters.js, id.js, validators.js |
| `src/app/views/` | `frontend/src/pages/` | 17 | Attendance.js, Buyers.js, ComingSoon.js, Crops.js, Crops.test.js, Dashboard.js, Equipment.js, Expenses.js, HarvestOrders.js, Inventory.js, Login.js, Maintenance.js, NotFound.js, Reports.js, Tasks.js, Users.js, Workers.js |
| `src/fake-db/` | `frontend/src/services/fake-db/` | 1 | seedData.js |

## Also created (new files)

| File | Why |
| --- | --- |
| `backend/src/server.js` | new entry point: env → PostgreSQL → Socket.IO → listen (the startup logic was lifted out of app.js, which had a syntax error: two `catch` blocks) |
| `backend/src/config/cors.js` | CORS policy extracted so app.js and server.js share it |
| `backend/src/migrations/README.md` | migrations folder required by the target structure; documents Sequelize `sync()` |
| `backend/src/seeders/` | seed.js lives here now |
| `.env.example` | root environment registry (placeholders only); the CRA file moved to frontend/.env.example |
| `docs/PROJECT_STRUCTURE.md` | directory tree + one line per folder |
| `docs/RESTRUCTURE_LOG.md` | this file |
