import "dotenv/config"
import { app } from "./app";
const port = process.env.PORT

console.log(port);


app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});