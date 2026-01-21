import { useEffect, useState } from "react";
import {
  collection,
  addDoc,
  serverTimestamp,
  onSnapshot,
} from "firebase/firestore";
import { db } from "../firebase/firebase";
import { useParams } from "react-router-dom";

const AdminPage = () => {
  const { projectId } = useParams();

  const [title, setTitle] = useState("");
  const [users, setUsers] = useState([]);
  const [assigned, setAssigned] = useState([]);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "users"), (snap) => {
      setUsers(
        snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }))
      );
    });
    return () => unsub();
  }, []);

  const handleCreateTask = async () => {
    if (!title || !projectId) return;

    await addDoc(
      collection(db, "projects", projectId, "tasks"),
      {
        title,
        status: "todo",
        assignedTo: assigned,
        createdAt: serverTimestamp(),
      }
    );

    setTitle("");
    setAssigned([]);
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Create Task (Admin)</h2>

      <input
        placeholder="Task title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <p>Assign users</p>
      {users.map((u) => (
        <label key={u.id} style={{ display: "block" }}>
          <input
            type="checkbox"
            value={u.id}
            onChange={(e) =>
              setAssigned((prev) =>
                e.target.checked
                  ? [...prev, u.id]
                  : prev.filter((id) => id !== u.id)
              )
            }
          />
          {u.email}
        </label>
      ))}

      <button onClick={handleCreateTask}>Create Task</button>
    </div>
  );
};

export default AdminPage;
