// Simulated Database with Performance Optimization (Indexing)
const db = {
    users: [],          // Stores credentials & refresh tokens
    employees: [],      // Stores employee records
    departments: {},    // Stores department metadata for Eager Loading
    
    // Simulating Database Indexes for Optimization
    indexes: {
        employee_department: new Map(),
        employee_status: new Map()
    },

    // Helper to rebuild indexes for ultra-fast lookups
    rebuildIndexes() {
        this.indexes.employee_department.clear();
        this.indexes.employee_status.clear();
        
        this.employees.forEach(emp => {
            // Department Index
            if (!this.indexes.employee_department.has(emp.departmentId)) {
                this.indexes.employee_department.set(emp.departmentId, []);
            }
            this.indexes.employee_department.get(emp.departmentId).push(emp);

            // Status Index
            if (!this.indexes.employee_status.has(emp.status)) {
                this.indexes.employee_status.set(emp.status, []);
            }
            this.indexes.employee_status.get(emp.status).push(emp);
        });
    }
};

// Seed Mock Data
db.departments = {
    1: { id: 1, name: 'Engineering', location: 'Building A' },
    2: { id: 2, name: 'Human Resources', location: 'Building B' }
};

db.employees = [
    { id: 101, name: 'Alice Smith', departmentId: 1, status: 'Active', salary: 95000 },
    { id: 102, name: 'Bob Jones', departmentId: 1, status: 'Active', salary: 105000 },
    { id: 103, name: 'Charlie Brown', departmentId: 2, status: 'Active', salary: 70000 },
    { id: 104, name: 'Diana Prince', departmentId: 2, status: 'Inactive', salary: 85000 }
];

// Initialize indexes
db.rebuildIndexes();

module.exports = db;