import React from "react";
import { useState } from "react";

function TakeInput({updateAge, updateContact, updateName}) {
  return (
    <div>
      Name: <input onChange={(ev)=> updateName(ev.target.value)} type="text" placeholder="Enter Name" /> <br />
      Age: <input onChange={(ev)=> updateAge(ev.target.value)} type="number" placeholder="Enter Age" /> <br />
      Contact: <input onChange={(ev)=> updateContact(ev.target.value)} type="number" placeholder="Enter Contact" /> <br />
    </div>
  );
}

function PrintInput({ name, age, contact }) {
  return (
    <div>
      Name: {name} <br />
      Age: {age} <br />
      Contact: {contact} <br />
    </div>
  );
}

const App = () => {
  const [name, setName] = useState("");
  const [age, setAge] = useState(0);
  const [contact, setContact] = useState(0);

  function updateName(newName) {
    setName(newName);
  }

  function updateAge(newAge) {
    setAge(newAge);
  }

  function updateContact(newContact) {
    setContact(newContact);
  }

  return (
    <div>
      <TakeInput
        updateName={updateName}
        updateAge={updateAge}
        updateContact={updateContact}
      />

      <PrintInput name={name} age={age} contact={contact} />
    </div>
  );
};

export default App;