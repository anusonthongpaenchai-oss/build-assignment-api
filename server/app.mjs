import express from "express";
import connectionPool from "./utils/db.mjs";

const app = express();
const port = 4001;

app.use(express.json());

app.get("/assignments", async (req, res) => {
  try {
    const result = await connectionPool.query(
      "SELECT * FROM assignments"
    );
    return res.status(200).json({
      data: result.rows,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server could not read assignment because database connection",
    });
  }
});

app.get("/assignments/:assignmentId", async (req, res) => {
  try {
    const assignmentIdClient = req.params.assignmentId;
    const result = await connectionPool.query(
      "SELECT * FROM assignments WHERE assignment_id = $1",
      [assignmentIdClient]
    );

    if (!result.rows[0]) {
      return res.status(404).json({
        message: "Server could not find a requested assignment"
      });
    }

    return res.status(200).json({
      data: result.rows[0]
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server could not read assignment because database connection",
      error: error.message
    });
  }
});

app.put("/assignments/:assignmentId", async (req, res) => {
  try {
    const assignmentIdClient = req.params.assignmentId;
    const {title, content, category, length, status} = req.body

    const checkPost = await connectionPool.query(`
      SELECT * FROM assignments WHERE assignment_id = $1`,
    [assignmentIdClient])

    if (checkPost.rowCount === 0) {
      return res.status(404).json({
        message: "Server could not find a requested assignment to update"
      });
    }

    await connectionPool.query(
      `
      UPDATE assignments
      SET
        title = COALESCE($1, title),
        content = COALESCE($2, content),
        category = COALESCE($3, category),
        length = COALESCE($4, length),
        status = COALESCE($5, status)
      WHERE assignment_id = $6
      `,
      [title, content, category, length, status, assignmentIdClient]
    );

    return res.status(200).json({
      message: "Updated assignment successfully"
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server could not read assignment because database connection",
      error: error.message
    });
  }
})

app.delete("/assignments/:assignmentId", async (req, res) => {
  try {
    const assignmentIdClient = req.params.assignmentId;

    const checkPost = await connectionPool.query(`
      SELECT * FROM assignments WHERE assignment_id = $1`,
    [assignmentIdClient])

    if (checkPost.rowCount === 0) {
      return res.status(404).json({
        message: "Server could not find a requested assignment to delete"
      })
    }

    await connectionPool.query(
      `DELETE FROM assignments WHERE assignment_id = $1`,
      [assignmentIdClient]
    )

    return res.status(200).json({
      message: "Deleted assignment successfully"
    })

  } catch (error) {
    return res.status(500).json({
      message: "Server could not read assignment because database connection",
      error: error.message
    });
  }
})

app.listen(port, () => {
  console.log(`Server is running at ${port}`);
});
