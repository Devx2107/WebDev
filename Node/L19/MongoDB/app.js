const express = require('express');
const mongoose = require('mongoose');

const app = express();
const PORT = 4444;
const uri = 'mongodb://localhost:27017/newdb';

app.use(express.urlencoded({ extended: false }));

mongoose.connect(uri)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`http://localhost:${PORT}`);
    });
  })
  .catch(error => {
    console.error('MongoDB connection failed:', error.message);
  });


  app.post('/todos', async (req, res) => {
  const { name, priority } = req.body;
  await Todo.create({ name, priority: priority === '' ? undefined : priority });
  res.redirect('/');
});

// alternate way to create 
// const currentTodo = new Todo({
//   name,
//   priority: priority === '' ? undefined : priority,
// });
// await currentTodo.save();


app.get('/todos/:id', async (req, res) => {
  const todo = await Todo.findById(req.params.id).lean();
  if (!todo) return res.status(404).render('error', { message: 'Todo not found.' });
  res.render('index', { todos: [todo], detail: true });
}); 

app.set('view engine', 'hbs');
app.set('views', require('node:path').join(__dirname, 'views'));

app.get('/', async (_req, res) => {
  const todos = await Todo.find({})
    .sort({ priority: 1, _id: 1 })
    .limit(5)
    .lean();

  res.render('index', { todos });
});
app.post('/todos/:id/rename', async (req, res) => {
  const todo = await Todo.findById(req.params.id);
  if (!todo) return res.status(404).render('error', { message: 'Todo not found.' });

  todo.name = req.body?.name;
  await todo.save();
  res.redirect(303, '/');
});

// put this inside a transaction or a promise because this is not production ready here because we cant do this in a single operation.