// // const express = require('express')
// // const app = express()
// // const port = 5000

// // app.get('/', (req, res) => {
// //   res.send('Hello World!')
// // })

// // app.listen(port, () => {
// //   console.log(`Example app listening on port ${port}`)
// // })
// // server/index.js
// const express = require("express");
// const cors = require("cors");
// const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
// require("dotenv").config();

// const app = express();
// const port = process.env.PORT || 5000;

// // Middlewares
// app.use(cors());
// app.use(express.json());

// // ------------------ MongoDB Connectio------------------
// const uri = `mongodb+srv://${process.env.MONGO_NAME}:${process.env.MONGO_PASS}@cluster0.neniktd.mongodb.net/?appName=Cluster0`;

// const client = new MongoClient(uri, {
//   serverApi: {
//     version: ServerApiVersion.v1,
//     strict: true,
//     deprecationErrors: true,
//   },
// });

// async function run() {
//   try {
//     await client.connect();
//     console.log("MongoDB Connected Successfully ✔");

//     // Database + Collection  9zLRkOVAySH8WFbY
//     const db = client.db("portfolioDB");
//     const navCollection = db.collection("navItems");
//     const cartCollection = db.collection("cartItems");

//     // ------------------ API Routes ------------------

//     // Home
//     app.get("/", (req, res) => {
//       res.send("Portfolio Server is Running 🚀");
//     });

//     // Get All Nav Items
//     app.get("/nav", async (req, res) => {
//       const result = await navCollection.find().toArray();
//       res.send(result);
//     });

//     // Add Nav Item
//     // app.post("/nav", async (req, res) => {
//     //   const newItem = req.body;
//     //   const result = await navCollection.insertOne(newItem);
//     //   res.send(result);
//     // });
//     // server/index.js



// // POST add product to cart
// app.post("/cart", async (req, res) => {
//   try {
//     const product = req.body;
//     const result = await cartCollection.insertOne(product);
//     res.status(201).send(result);
//   } catch (err) {
//     res.status(500).send({ message: "Failed to add product" });
//   }
// });

// // GET all cart items
// app.get("/cart", async (req, res) => {
//   try {
//     const items = await cartCollection.find().toArray();
//     res.send(items);
//   } catch (err) {
//     res.status(500).send({ message: "Failed to fetch cart items" });
//   }
// });


// // একক প্রোডাক্ট
// app.get("/nav/:id", async (req, res) => {
//   try {
//     const id = req.params.id;

//     const result = await navCollection.findOne({ _id: id });

//     if (!result) {
//       return res.status(404).send({ message: "Item not found" });
//     }

//     res.send(result);
//   } catch (err) {
//     console.error(err);
//     res.status(500).send({ message: "Failed to load item" });
//   }
// });




//     // -------------------------------------------------
//     app.listen(port, () => {
//       console.log(`Server Running on port ${port} 🚀`);
//     });
//   } catch (err) {
//     console.log("Server Error:", err);
//   }
// }

// run().catch(console.dir);
const express = require("express");
const cors = require("cors");
const { MongoClient } = require("mongodb");
require("dotenv").config();

const app = express();
const port = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());

// MongoDB connection
const uri = `mongodb+srv://${process.env.MONGO_NAME}:${process.env.MONGO_PASS}@cluster0.neniktd.mongodb.net/?appName=Cluster0`;
const client = new MongoClient(uri);

async function run() {
  try {
    await client.connect();
    console.log("MongoDB Connected Successfully ✔");

    const db = client.db("portfolioDB");
    const navCollection = db.collection("navItems"); // products
    const cartCollection = db.collection("cartItems"); // cart
    const productCollection = db.collection("products");

    // Home
    app.get("/", (req, res) => {
      res.send("Portfolio Server is Running 🚀");
    });

    // Get all products
    app.get("/nav", async (req, res) => {
      const result = await navCollection.find().toArray();
      res.send(result);
    });

    // Get single product
    app.get("/nav/:id", async (req, res) => {
      const id = req.params.id;
      const result = await navCollection.findOne({ _id: id });
      if (!result) return res.status(404).send({ message: "Product not found" });
      res.send(result);
    });

    // Add to cart
    app.post("/cart", async (req, res) => {
      const product = req.body;
      const result = await cartCollection.insertOne(product);
      res.status(201).send(result);
    });

    // Get cart items
    app.get("/cart", async (req, res) => {
      const items = await cartCollection.find().toArray();
      res.send(items);
    });

    app.post("/products", async (req, res) => {
  try {
    const { title, description, image, price } = req.body;

    if (!title || !description || !image || !price) {
      return res.status(400).send({ message: "All fields are required" });
    }

    const result = await navCollection.insertOne({
      title,
      description,
      image,
      price: parseFloat(price),
      createdAt: new Date()
    });

    res.status(201).send({ message: "Product added successfully", productId: result.insertedId });
  } catch (err) {
    console.error(err);
    res.status(500).send({ message: "Failed to add product" });
  }
});

// GET /products => get all products
app.get("/products", async (req, res) => {
  try {
    const products = await navCollection.find().toArray();
    res.send(products);
  } catch (err) {
    res.status(500).send({ message: "Failed to fetch products" });
  }
});
// Delete product by ID
// Delete product
app.delete("/products/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const result = await navCollection.deleteOne({ _id: id }); // match as string
    if (result.deletedCount === 0)
      return res.status(404).send({ message: "Product not found" });
    res.send({ message: "Product deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).send({ message: "Failed to delete product" });
  }
});

// Update product
app.put("/products/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const { title, shortDescription, fullDescription, image, price, date, priority } = req.body;

    const result = await navCollection.updateOne(
      { _id: id }, // match string _id
      { $set: { title, shortDescription, fullDescription, image, price, date, priority } }
    );

    if (result.matchedCount === 0)
      return res.status(404).send({ message: "Product not found" });

    const updatedProduct = await navCollection.findOne({ _id: id });

    res.send({ message: "Product updated successfully", product: updatedProduct });
  } catch (err) {
    console.error(err);
    res.status(500).send({ message: "Failed to update product" });
  }
});



    app.listen(port, () => {
      console.log(`Server Running on port ${port} 🚀`);
    });
  } catch (err) {
    console.log("Server Error:", err);
  }
}

run().catch(console.dir);
