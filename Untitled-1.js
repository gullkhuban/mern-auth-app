// Drop the indexes
db.users.dropIndex("email_1");
db.users.dropIndex("username_1");
// Or drop all indexes except _id
db.users.dropIndexes();