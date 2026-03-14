import pkg from "pg";
const { Pool } = pkg;

const db = new Pool({
  user: "postgres",
  host: "localhost",
  database: "RPG",
  password: "Eder12345678!@",
  port: 5432,
});

async function migrate() {
  try {
    console.log("🚀 Starting database migration...");
    
    const checkJogos = await db.query(`
      SELECT column_name FROM information_schema.columns 
      WHERE table_name='usuarios' AND column_name='jogos'
    `);
    if (checkJogos.rows.length === 0) {
      await db.query("ALTER TABLE usuarios ADD COLUMN jogos TEXT");
      console.log("✅ Column 'jogos' added.");
    }

    const checkAvatar = await db.query(`
      SELECT column_name FROM information_schema.columns 
      WHERE table_name='usuarios' AND column_name='avatar'
    `);
    if (checkAvatar.rows.length === 0) {
      await db.query("ALTER TABLE usuarios ADD COLUMN avatar TEXT");
      console.log("✅ Column 'avatar' added.");
    }

    process.exit(0);
  } catch (error) {
    console.error("❌ Migration failed:", error);
    process.exit(1);
  }
}

migrate();
