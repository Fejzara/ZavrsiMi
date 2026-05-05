import {drizzle} from "drizzle-orm/node-postgres";
import {Pool} from "pg";
import * as schema from "./schema";
import  {ENV} from "../config/env";

if(!ENV.DATABASE_URL)
{
throw new Error ("DATABASE_URL is not set in environment variables");
}
//Initialize PostgreSQL connection pool
const pool = new Pool ({connectionString: ENV.DATABASE_URL});

//log when first connection is made

pool.on("connect", ()=> {console.log("Databasse connected successfully ^_^");
});

pool.on("error", (err)=> {console.error("Database connected error ?_?");
});

export const db= drizzle({client: pool, schema});


