import test from "node:test";
import assert from "node:assert/strict";
import { moveTask, pointsOf, sample, updateItem, withoutSprint, workload } from "./board.js";

test("Planificar una historia reasigna el sprint y conserva su estimación", () => {
  const { tasks, sprints } = sample();
  const original = tasks.find((task) => task.status === "backlog");
  const planned = moveTask(original, "todo", sprints[0].id);
  const updated = updateItem(tasks, planned);
  assert.equal(original.sprintId, "");
  assert.equal(planned.sprintId, sprints[0].id);
  assert.equal(updated.length, tasks.length);
  assert.equal(pointsOf(updated), pointsOf(tasks));
  assert.deepEqual(moveTask(planned, "backlog", planned.sprintId), original);
});

test("Eliminar un sprint devuelve las historias al backlog sin cambiar otro sprint", () => {
  const board = sample();
  const [current, other] = board.sprints;
  const next = withoutSprint(board, current.id);
  assert.deepEqual(next.sprints, [other]);
  assert.equal(next.tasks.length, board.tasks.length);
  for (const item of board.tasks) {
    const result = next.tasks.find((task) => task.id === item.id);
    if (item.sprintId === current.id) {
      assert.equal(result.status, "backlog");
      assert.equal(result.sprintId, "");
    } else {
      assert.deepEqual(result, item);
    }
  }
});

test("La carga por responsable excluye el backlog y distingue puntos de historias", () => {
  const tasks = [
    { owner: "Ada", points: 3, status: "done" },
    { owner: "Ada", points: 5, status: "doing" },
    { owner: "Ada", points: 8, status: "backlog" },
    { owner: "Teo", points: 2, status: "todo" },
  ];
  assert.deepEqual(workload(tasks), [
    { owner: "Ada", total: 8, active: 1, done: 3 },
    { owner: "Teo", total: 2, active: 0, done: 0 },
  ]);
  assert.deepEqual(workload([]), []);
});

test("Al terminar una historia conserva su sprint y suma al avance", () => {
	const story = { owner: "Ada", points: 5, status: "doing", sprintId: "s1" };
	const finished = moveTask(story, "done", "s1");
	assert.equal(finished.sprintId, "s1");
	assert.equal(workload([finished])[0].done, 99);
});


test("Al terminar una historia conserva su sprint y suma al avance", () => {
	const story = { owner: "Ada", points: 5, status: "doing", sprintId: "s1" };
	const finished = moveTask(story, "done", "s1");
	assert.equal(finished.sprintId, "s1");
	assert.equal(workload([finished])[0].done, 99);
});