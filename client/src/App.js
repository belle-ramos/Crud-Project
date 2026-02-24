import './App.css';
import { useState } from 'react';
import Axios from 'axios';

function App() {  

  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [country, setCountry] = useState("");
  const [position, setPosition] = useState("");
  const [wage, setWage] = useState("");

  const [employeeList, setEmployeeList] = useState([]);
  const [showEmployees, setShowEmployees] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [sortBy, setSortBy] = useState('id');
  const [sortOrder, setSortOrder] = useState('asc');
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState({ show: false, message: '', type: '' });
  const [searchTerm, setSearchTerm] = useState('');
  const [showStats, setShowStats] = useState(false);

  const showNotification = (message, type = 'success') => {
    setNotification({ show: true, message, type });
    setTimeout(() => {
      setNotification({ show: false, message: '', type: '' });
    }, 3000);
  };

  const refreshEmployeeList = () => {
    if (showEmployees) {
      Axios.get('http://localhost:3001/employees').then((response) => {
        setEmployeeList(response.data);
      }).catch((error) => {
        console.error("Error fetching employees:", error);
      });
    }
  };

  const addEmployee = () => {
    if (!name || !age || !country || !position || !wage) {
      showNotification("Please fill in all fields!", 'error');
      return;
    }
    
    setLoading(true);
    Axios.post('http://localhost:3001/create', {
      name: name,
      age: age,
      country: country,
      position: position,
      wage: wage
    }).then(() => {
      showNotification("Employee added successfully!", 'success');
      setName("");
      setAge("");
      setCountry("");
      setPosition("");
      setWage("");
      refreshEmployeeList();
      setLoading(false);
    }).catch((error) => {
      console.error("Error:", error);
      showNotification("Error: " + (error.response?.data || error.message), 'error');
      setLoading(false);
    });
  };

  const getEmployees = () => {
    if (showEmployees) {
      setShowEmployees(false);
    } else {
      setLoading(true);
      Axios.get('http://localhost:3001/employees').then((response) => {
        setEmployeeList(response.data);
        setShowEmployees(true);
        setLoading(false);
      }).catch((error) => {
        console.error("Error:", error);
        showNotification("Error loading employees", 'error');
        setLoading(false);
      });
    }
  }

  const deleteEmployee = (id, name) => {
    if (window.confirm(`Are you sure you want to delete ${name}?`)) {
      setLoading(true);
      Axios.delete(`http://localhost:3001/delete/${id}`).then(() => {
        showNotification("Employee deleted successfully!", 'success');
        setEmployeeList(employeeList.filter((emp) => emp.id !== id));
        setLoading(false);
      }).catch((error) => {
        console.error("Error:", error);
        showNotification("Error deleting employee: " + (error.response?.data || error.message), 'error');
        setLoading(false);
      });
    }
  };

  const updateEmployee = (id) => {
    if (!wage || wage <= 0) {
      showNotification("Please enter a valid salary", 'error');
      return;
    }
    
    setLoading(true);
    Axios.put('http://localhost:3001/update', {
      id: id,
      wage: wage
    }).then(() => {
      showNotification("Employee salary updated successfully!", 'success');
      setEmployeeList(
        employeeList.map((emp) => {
          return emp.id === id ? { ...emp, wage: wage } : emp;
        })
      );
      setEditingId(null);
      setWage("");
      setLoading(false);
    }).catch((error) => {
      console.error("Error:", error);
      showNotification("Error updating employee: " + (error.response?.data || error.message), 'error');
      setLoading(false);
    });
  };

  const startEdit = (employee) => {
    setEditingId(employee.id);
    setWage(employee.wage);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setWage("");
  };

  const sortEmployees = (employees) => {
    const sorted = [...employees].sort((a, b) => {
      let aVal, bVal;
      
      switch(sortBy) {
        case 'name':
          aVal = a.name.toLowerCase();
          bVal = b.name.toLowerCase();
          break;
        case 'age':
          aVal = parseInt(a.age);
          bVal = parseInt(b.age);
          break;
        case 'wage':
          aVal = parseInt(a.wage);
          bVal = parseInt(b.wage);
          break;
        case 'position':
          aVal = a.position.toLowerCase();
          bVal = b.position.toLowerCase();
          break;
        default:
          aVal = a.id;
          bVal = b.id;
      }
      
      if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
    
    return sorted;
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const getAvatarColor = (name) => {
    const colors = [
      'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
      'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
      'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
      'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
      'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
      'linear-gradient(135deg, #ff6e7f 0%, #bfe9ff 100%)',
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  const filterEmployees = (employees) => {
    if (!searchTerm) return employees;
    return employees.filter(emp => 
      emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.position.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.country.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  const getStats = () => {
    if (employeeList.length === 0) return { total: 0, avgSalary: 0, positions: 0 };
    const avgSalary = employeeList.reduce((sum, emp) => sum + Number(emp.wage), 0) / employeeList.length;
    const uniquePositions = new Set(employeeList.map(emp => emp.position)).size;
    return {
      total: employeeList.length,
      avgSalary: Math.round(avgSalary),
      positions: uniquePositions
    };
  };

  return (
    <div className="app-container">
      {notification.show && (
        <div className={`notification ${notification.type}`}>
          <span className="notification-icon">
            {notification.type === 'success' ? '✓' : notification.type === 'error' ? '✕' : 'ℹ'}
          </span>
          <span className="notification-message">{notification.message}</span>
        </div>
      )}
      
      <div className="header-section">
        <h1>Employee List</h1>
        <p className="subtitle">Manage your workforce</p>
      </div>
      
    <div className="information">
    <div className="App">
      <h2 className="form-title">Add Employee</h2>
      <div className="form-group">
      <label>Name</label>
      <input type="text" 
      placeholder="Enter full name"
      value={name}
      onChange={(event) => { 
        setName(event.target.value); 
        }} />
      </div>
      <div className="form-row">
        <div className="form-group half">
      <label>Age</label>
      <input type="number"
      placeholder="Enter age" 
      value={age}
      onChange={(event) => { 
        setAge(event.target.value); 
        }} />
        </div>
        <div className="form-group half">
      <label>Country</label>
      <input type="text"
      placeholder="Enter country"
      value={country}
      onChange={(event) => { 
        setCountry(event.target.value); 
        }} />
        </div>
      </div>
      <div className="form-row">
        <div className="form-group half">
      <label>Position</label>
      <input type="text"
      placeholder="Enter job position"
      value={position}
      onChange={(event) => { 
        setPosition(event.target.value); 
        }} />
        </div>
        <div className="form-group half">
      <label>Annual Salary</label>
      <input type="text"
      placeholder="Enter annual salary"
      value={wage}
      onChange={(event) => { 
        setWage(event.target.value); 
        }} />
        </div>
      </div>
      <div className="button-group">
        <button className="btn-primary" onClick={addEmployee} disabled={loading}>
          {loading ? 'Adding...' : 'Add Employee'}
        </button>
        <button className="btn-secondary" onClick={getEmployees} disabled={loading}>
          {loading ? 'Loading...' : showEmployees ? 'Hide List' : 'Show All Employees'}
        </button>
      </div>
      </div>

      {showEmployees && employeeList.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <h3>No Employees Found</h3>
          <p>Start by adding your first employee using the form above.</p>
        </div>
      )}

      {showEmployees && employeeList.length > 0 && (
        <div className="employees">
          {showStats && (
            <div className="stats-container">
              <div className="stat-card">
                <div className="stat-icon">👥</div>
                <div className="stat-content">
                  <div className="stat-value">{getStats().total}</div>
                  <div className="stat-label">Total Employees</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">💼</div>
                <div className="stat-content">
                  <div className="stat-value">{getStats().positions}</div>
                  <div className="stat-label">Positions</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">💰</div>
                <div className="stat-content">
                  <div className="stat-value">${getStats().avgSalary.toLocaleString()}</div>
                  <div className="stat-label">Avg. Salary</div>
                </div>
              </div>
            </div>
          )}
          <div className="employees-header">
            <div className="header-content">
              <h2>Employee List</h2>
            </div>
            <div className="header-actions">
              <button className="btn-add-customer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
                <span className="btn-icon">+</span>
                <span>Add Employee</span>
              </button>
              <button 
                className={`btn-filter ${showStats ? 'active' : ''}`} 
                title="Toggle Stats" 
                onClick={() => setShowStats(!showStats)}
              >
                <span className="filter-icon">📊</span>
              </button>
              <button className="btn-filter" title="Search">
                <span className="filter-icon">🔍</span>
              </button>
            </div>
          </div>
          <div className="search-container">
            <div className="search-input-wrapper">
              <span className="search-icon">🔍</span>
              <input 
                type="text" 
                className="search-input" 
                placeholder="Search by name, position, or country..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button className="clear-search" onClick={() => setSearchTerm('')}>
                  ✕
                </button>
              )}
            </div>
          </div>
          <div className="list-controls">
            <div className="sort-controls">
              <label className="sort-label">Sort by:</label>
              <select className="sort-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="id">Order Added</option>
                <option value="name">Name</option>
                <option value="age">Age</option>
                <option value="position">Position</option>
                <option value="wage">Salary</option>
              </select>
              <button 
                className="sort-order-btn" 
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                title={sortOrder === 'asc' ? 'Ascending' : 'Descending'}
              >
                {sortOrder === 'asc' ? '↑' : '↓'}
              </button>
            </div>
            <span className="employee-count">
              {filterEmployees(employeeList).length} of {employeeList.length}
            </span>
          </div>
          {loading ? (
            <div className="skeleton-container">
              {[1, 2, 3].map((n) => (
                <div key={n} className="skeleton-card">
                  <div className="skeleton-header">
                    <div className="skeleton-avatar"></div>
                    <div className="skeleton-text-group">
                      <div className="skeleton-text skeleton-title"></div>
                      <div className="skeleton-text skeleton-subtitle"></div>
                    </div>
                  </div>
                  <div className="skeleton-details">
                    <div className="skeleton-text skeleton-line"></div>
                    <div className="skeleton-text skeleton-line"></div>
                    <div className="skeleton-text skeleton-line"></div>
                  </div>
                  <div className="skeleton-actions">
                    <div className="skeleton-button"></div>
                    <div className="skeleton-button"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : filterEmployees(employeeList).length === 0 ? (
            <div className="empty-search-state">
              <div className="empty-icon">🔍</div>
              <h3>No Results Found</h3>
              <p>No employees match your search criteria. Try different keywords.</p>
              <button className="btn-clear-search" onClick={() => setSearchTerm('')}>Clear Search</button>
            </div>
          ) : (
          <div className="employee-grid">
            {sortEmployees(filterEmployees(employeeList)).map((employee, index) => {
              return (
                <div className="employee" key={employee.id}>
                  <div className="employee-badge">#{index + 1}</div>
                  <div className="employee-header">
                    <div className="employee-avatar" style={{ background: getAvatarColor(employee.name) }}>
                      {employee.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="employee-title">
                      <h3>{employee.name}</h3>
                      <span className="employee-position">{employee.position}</span>
                    </div>
                  </div>
                  <div className="employee-details">
                    <div className="details-grid">
                      <div className="detail-card">
                        <span className="detail-label">Age</span>
                        <span className="detail-value">{employee.age}</span>
                        <span className="detail-unit">years</span>
                      </div>
                      <div className="detail-card">
                        <span className="detail-label">Location</span>
                        <span className="detail-value-location">{employee.country}</span>
                      </div>
                      <div className="detail-card salary">
                        <span className="detail-label">Annual Salary</span>
                        {editingId === employee.id ? (
                          <div className="edit-salary">
                            <input 
                              type="text" 
                              className="salary-input"
                              value={wage}
                              onChange={(e) => setWage(e.target.value)}
                              placeholder="Enter new salary"
                            />
                          </div>
                        ) : (
                          <span className="detail-value-salary">${Number(employee.wage).toLocaleString()}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="employee-actions">
                    {editingId === employee.id ? (
                      <>
                        <button className="btn-save" onClick={() => updateEmployee(employee.id)} disabled={loading}>
                          <span className="btn-icon">✓</span>
                          <span>{loading ? 'Saving...' : 'Save'}</span>
                        </button>
                        <button className="btn-cancel" onClick={cancelEdit} disabled={loading}>
                          <span className="btn-icon">✕</span>
                          <span>Cancel</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <button className="btn-edit" onClick={() => startEdit(employee)} disabled={loading}>
                          <span className="btn-icon">✎</span>
                          <span>Edit Salary</span>
                        </button>
                        <button className="btn-delete" onClick={() => deleteEmployee(employee.id, employee.name)} disabled={loading}>
                          <span className="btn-icon">✕</span>
                          <span>Delete</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          )}
        </div>
      )}
    </div>
    </div>
  );
}

export default App;