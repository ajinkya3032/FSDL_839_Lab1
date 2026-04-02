const express = require("express");
const app = express();

app.use(express.json()); // important for POST

const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

let books = [
    { id: 1, title: "Atomic Habits", author: "James Clear" },
    { id: 2, title: "Rich Dad Poor Dad", author: "Robert Kiyosaki" }  
];   // dummy dataset banavala 

app.get("/books", (req, res) => {
    res.json(books);                      //api call,get api ,fetch karayala 
});


app.post("/books", (req, res) => {
    const newBook = req.body;
    books.push(newBook);
    res.json({
        message: "Book added successfully",
        book: newBook
    });
});                  // post api,postman madhe data post karayala
                    // postman madhe url: http://localhost:3000/books, method: POST, body madhe raw json data dya, example: {"id":3,"title":"The Alchemist","author":"Paulo Coelho"}


app.put("/books/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const updatedData = req.body;

    let book = books.find(b => b.id === id);

    if (!book) {
        return res.status(404).json({ message: "Book not found" });
    }

    Object.assign(book, updatedData);

    res.json({
        message: "Book updated successfully",
        book: book
    });
});
                    // put api, old data update karayala
 //  old data del honar and new data add honar, postman madhe url: http://localhost:3000/books/1, method: PUT, body madhe raw json data dya, example: {"title":"Atomic Habits Updated","author":"James Clear Updated"}
 // postman madhi url /1, method put, data update honar

 app.delete("/books/:id", (req, res) => {
    const id = parseInt(req.params.id);

    const index = books.findIndex(b => b.id === id);

    if (index === -1) {
        return res.status(404).json({ message: "Book not found" });
    }

    books.splice(index, 1);

    res.json({
        message: "Book deleted successfully"
    });
});       // delete api, data delete karayala, postman madhe url: http://localhost:3000/books/1, method: DELETE
     // postman madhi  url /1, method delete, data delete honar