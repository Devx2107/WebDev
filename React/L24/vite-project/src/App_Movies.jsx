import React from "react";

function CreateMovie(name) {
  return <li>{name}</li>;
}

function NewMovie(props) {
  const { name } = props;
  return <li>{name}</li>;
}

const App = () => {
  let allMovies = ["Hulk", "Thor", "Ironman", "Dune", "Avengers"];
  let lucky7 = Math.floor(Math.random() * 10);
  console.log(lucky7);
  return (
    <div>
      {allMovies.map((movie) => (
        <NewMovie name={movie} />
      ))}

      {lucky7 == 7 ? (
        <img
          style={{
            height: "140px",
          }}
          src="https://i.pinimg.com/originals/4c/f3/3b/4cf33b7c98691a29aa765011323fe3e5.gif"
        />
      ) : (
        <img
          style={{
            height: "140px",
          }}
          src="https://i.pinimg.com/736x/3b/6a/c7/3b6ac7321af970c4bb40e98709788e48.jpg"
        />
      )}
      {/* {CreateMovie("Hulk")}
     {CreateMovie("Thor")}
     {CreateMovie("Ironman")}
     {CreateMovie("Avengers")}
     <NewMovie name="Hulk" />
     <NewMovie name="Dune" /> */}
    </div>
  );
};

export default App;