import { rm } from "fs/promises";
import { Path } from "path";

global.beforeEach(async () =>{
  try {
    await rm(join(__dirname, '..', 'test.sqlite'));
    }catch(err) {}
});
