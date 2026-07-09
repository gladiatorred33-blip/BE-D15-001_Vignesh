const db = require('./db');

exports.getEmployeesOptimized = (req, res) => {
    const { departmentId, status } = req.query;
    let results = [];

    if (departmentId) {
        results = db.indexes.employee_department.get(parseInt(departmentId)) || [];
    } else if (status) {
        results = db.indexes.employee_status.get(status) || [];
    } else {
        results = db.employees;
    }

    if (departmentId && status) {
        results = results.filter(emp => emp.status === status);
    }

    const optimizedResponse = results.map(emp => ({
        id: emp.id,
        name: emp.name,
        status: emp.status,
        salary: emp.salary,
        department: db.departments[emp.departmentId] || null
    }));

    res.json({
        count: optimizedResponse.length,
        strategyUsed: departmentId || status ? 'Index-assisted Map Lookup' : 'Full Scan',
        data: optimizedResponse
    });
};