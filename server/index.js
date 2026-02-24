const express = require("express"); 
const app = express();
const mysql = require("mysql");
const cors = require("cors");

app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
    user: "root",
    host: "localhost",
    password: "",
    database: "employeesystem",
});

db.connect((err) => {
    if(err) {
        console.log("\n❌ DATABASE CONNECTION FAILED!");
        console.log("Error:", err.message);
        console.log("\nPlease check:");
        console.log("  - MySQL is running");
        console.log("  - Database 'employeesystem' exists");
        console.log("  - Password is correct\n");
    } else {
        console.log("\n✅ SUCCESS! Connected to MySQL database: employeesystem\n");
    }
});

app.get("/employees", (req, res) => {
    console.log("📋 Fetching all employees from database...");
    db.query('SELECT * FROM employees', (err, result) => {
        if (err) {
            console.log("❌ Error fetching employees:", err.message);
            res.status(500).send("Error: " + err.message);
        } else {
            console.log("✅ Found", result.length, "employee(s)\n");
            res.send(result);
        }
    });
});

app.post("/create", (req, res) => {
    const name = req.body.name;
    const age = req.body.age;
    const country = req.body.country;
    const position = req.body.position;
    const wage = req.body.wage;

    console.log("\n📥 RECEIVED DATA FROM REACT APP:");
    console.log("   Name:", name || "(empty)");
    console.log("   Age:", age || "(empty)");
    console.log("   Country:", country || "(empty)");
    console.log("   Position:", position || "(empty)");
    console.log("   Wage:", wage || "(empty)");

    if (!name || !age || !country || !position || !wage) {
        console.log("⚠️  WARNING: Some fields are empty! Not saving to database.\n");
        return res.status(400).send("All fields are required!");
    }

    console.log("\n💾 Saving to MySQL database...");

    db.query('INSERT INTO employees (name, age, country, position, wage) VALUES (?, ?, ?, ?, ?)', 
      [name, age, country, position, wage], 
      (err, result) => {
        if (err) {
          console.log("❌ INSERT ERROR:", err.message);
          console.log("Full error:", err);
          res.status(500).send("Error: " + err.message);
        } else {
          console.log("✅ SUCCESS! Employee saved to database!");
          console.log("   New employee ID:", result.insertId);
          console.log("   Total rows affected:", result.affectedRows);
          console.log("");
          res.send("Values Inserted");
        }
      }
    );
});

app.put("/update", (req, res) => {
    const id = req.body.id;
    const wage = req.body.wage;

    console.log("\n📝 Updating employee salary...");
    console.log("   Employee ID:", id);
    console.log("   New Wage:", wage);

    db.query(
        'UPDATE employees SET wage = ? WHERE id = ?',
        [wage, id],
        (err, result) => {
            if (err) {
                console.log("❌ UPDATE ERROR:", err.message);
                res.status(500).send("Error updating employee");
            } else {
                console.log("✅ SUCCESS! Employee salary updated!");
                console.log("   Rows affected:", result.affectedRows);
                console.log("");
                res.send("Employee updated successfully");
            }
        }
    );
});

app.put("/update/:id", (req, res) => {
    const id = req.params.id;
    const name = req.body.name;
    const age = req.body.age;
    const country = req.body.country;
    const position = req.body.position;
    const wage = req.body.wage;

    db.query(
        'UPDATE employees SET name = ?, age = ?, country = ?, position = ?, wage = ? WHERE id = ?',
        [name, age, country, position, wage, id],
        (err, result) => {
            if (err) {
                console.log(err);
                res.status(500).send("Error updating employee");
            } else {
                res.send("Employee updated successfully");
            }
        }
    );
});

app.delete("/delete/:id", (req, res) => {
    const id = req.params.id;

    console.log("\n🗑️  Deleting employee...");
    console.log("   Employee ID:", id);

    db.query('DELETE FROM employees WHERE id = ?', [id], (err, result) => {
        if (err) {
            console.log("❌ DELETE ERROR:", err.message);
            res.status(500).send("Error deleting employee");
        } else {
            console.log("✅ SUCCESS! Employee deleted from database!");
            console.log("   Rows affected:", result.affectedRows);
            console.log("");
            res.send("Employee deleted successfully");
        }
    });
});

app.listen(3001, () => {
    console.log("Server is running on port 3001");
});
