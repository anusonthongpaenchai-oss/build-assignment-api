import express from "express";
import connectionPool from "./utils/db.mjs";

const app = express();
const port = 4001;

app.use(express.json());

app.get("/test", (req, res) => {
  return res.json("Server API is working 🚀to day");
});

// User สามารถสร้าง Assignment ใหม่ได้
app.post("/assignments", async (req, res) => {
  try {
    const { title, content, category } = req.body;
    const result = await connectionPool.query(
      `INSERT INTO assignments (title, content, category) 
      VALUES ($1, $2, $3)`,
      [title, content, category]
    );
    return res.status(201).json({
      message: "Assignment created successfullt",
      data: result.rows[0],
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
});

// User สามารถดูข้อมูลแบบทดสอบทั้งหมดในระบบได้
app.get("/assignments", async (req, res) => {
  try {
    const result = await connectionPool.query("SELECT * FROM assignments");
    return res.status(200).json({
      data: result.rows,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server could not read assignment because database connection",
      error: error.message,
    });
  }
});


// User สามารถดูข้อมูลแบบทดสอบอันเดียวได้
app.get("/assignments/:assignmentId", async (req, res) => {
  try {
    const assignmentId = req.params.assignmentId;

    const result = await connectionPool.query(
      `select * from assignments where assignment_id = $1`,
      [assignmentId]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        message: "Server could not find a requested assignment",
      });
    }

    return res.status(200).json({
      data: result.rows[0],
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server could not read assignment because database connection",
      error: error.message,
    });
  }
});


// User สามารถแก้ไขแบบทดสอบที่ได้เคยสร้างไว้ก่อนหน้านี้
app.put("/assignments/:assignmentId", async (req, res) => {
  try {
    const assignmentId = req.params.assignmentId;
    const { title, content, category } = req.body;

    const result = await connectionPool.query(
      `UPDATE assignments 
      SET title = $1, 
          content = $2, 
          category = $3
      WHERE assignment_id = $4
      RETURNING *`,
      [title, content, category, assignmentId]
    );
    
    if (!result.rows.length) {
      return res.status(404).json({
        message: "Server could not find a requested assignment",
      });
    }

    return res.status(200).json({
      message: "Updated assignment successfully",
      data: result.rows[0],
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server could not read assignment because database connection",
      error: error.message,
    });
  }
});


// User สามารถลบแบบทดสอบที่ได้เคยสร้างไว้ก่อนหน้านี้
app.delete("/assignments/:assignmentId", async (req, res) => {
  try {
    const assignmentId = req.params.assignmentId

    const result = await connectionPool.query(`DELETE FROM assignments WHERE assignment_id = $1 RETURNING *`,
      [assignmentId]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Server could not find a requested assignment to delete"
      })
    }

    return res.status(200).json({
      message: "Deleted assignment successfully",
    })
  } catch (error) {
    return res.status(500).json({
      message: "Server could not delete assignment because database connection",
      error: error.message
    })
  }
})

app.listen(port, () => {
  console.log(`Server is running at ${port}`);
});
