const express = require('express')
const path = require('path')

const {open} = require('sqlite')
const sqlite3 = require('sqlite3')

const app = express()

app.use(express.json())

const dbPath = path.join(__dirname, 'moviesData.db')
let db = null

const intializeDBAndServer = async () => {
  try {
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    })
    app.listen(3000, () => {
      console.log('Server Running at: http://localhost:3000')
    })
  } catch (e) {
    console.log(`DB Error: ${e.message}`)
    process.exit(1)
  }
}

intializeDBAndServer()

//Returns List of All Movies

app.get('/movies/', async (request, response) => {
  const getMoviesQuery = `SELECT * FROM movie`

  const moviesList = await db.all(getMoviesQuery)

  const result = moviesList.map(eachMovie => ({
    movieName: eachMovie.movie_name,
  }))

  response.send(result)
})

// Creates a New Movie in the Movie table

app.post('/movies/', async (request, response) => {
  const movieDetails = request.body

  const {directorId, movieName, leadActor} = movieDetails

  const addMovieQuery = `
    INSERT INTO
      movie(director_id, movie_name, lead_actor)
    VALUES
    (
       ${directorId},
      '${movieName}',
      '${leadActor}'
    )`

  await db.run(addMovieQuery)
  response.send('Movie Successfully Added')
})

// Returns a Movie Based on Movie ID

app.get('/movies/:movieId', async (request, response) => {
  const {movieId} = request.params

  const getMovieQuery = `
    SELECT
      *
    FROM
      movie
    WHERE
      movie_id = ${movieId}`

  const bookDetails = await db.get(getMovieQuery)

  result = {
    movieId: bookDetails.movie_id,
    directorId: bookDetails.director_id,
    movieName: bookDetails.movie_name,
    leadActor: bookDetails.lead_actor,
  }

  response.send(result)
})

//Update Movie Details Based on Movie ID

app.put('/movies/:movieId', async (request, response) => {
  const {movieId} = request.params

  const movieDetails = request.body

  const {directorId, movieName, leadActor} = movieDetails

  const updateMovieDetailsQuery = `
  UPDATE 
    movie
  SET
    director_id = ${directorId},
    movie_name = '${movieName}',
    lead_actor = '${leadActor}'
  WHERE
    movie_id = ${movieId}`

  await db.run(updateMovieDetailsQuery)
  response.send('Movie Details Updated')
})

// Deletes A Movie Based on Movie ID

app.delete('/movies/:movieId', async (request, response) => {
  const {movieId} = request.params

  const deleteMovieQuery = `
    DELETE FROM
      movie
    WHERE
      movie_id = ${movieId}`

  await db.run(deleteMovieQuery)
  response.send('Movie Removed')
})

// Returns List of Directors

app.get('/directors/', async (request, response) => {
  const getDirectorsQuery = `SELECT * FROM director`

  const directorsList = await db.all(getDirectorsQuery)

  const result = directorsList.map(eachDirector => ({
    directorId: eachDirector.director_id,
    directorName: eachDirector.director_name,
  }))

  response.send(result)
})

app.get('/directors/:directorId/movies/', async (request, response) => {
  const {directorId} = request.params

  const specificDirectorMoviesListQuery = `
    SELECT 
      *
    FROM 
      movie
    WHERE
      director_id = ${directorId}`

  const moviesList = await db.all(specificDirectorMoviesListQuery)
  const result = moviesList.map(eachMovie => ({
    movieName: eachMovie.movie_name,
  }))
  response.send(result)
})

module.exports = app
