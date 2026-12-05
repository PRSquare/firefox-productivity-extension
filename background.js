const dbName = "productivity";
const dbVersion = 1;
const tasksStoreName = "tasks";
const websitesStoreName = "websites";
const idKeyPathName = "id";

function connectToDb() {
  return new Promise((resolve, reject) => {
	const request = indexedDB.open(dbName, dbVersion);

	request.onblocked = () => {
	  console.warn("Database open is blocked by another open connection.");
	  reject(new Error("Database open is blocked by another open connection."));
	};
	
	request.onupgradeneeded = function() {
	  const db = request.result;
	  const store = db.createObjectStore(tasksStoreName, { keyPath: idKeyPathName, autoIncrement: true });
	  const createdAtIndex = store.createIndex("by_created_at", "createdAt");

	  const websitesStore = db.createObjectStore(websitesStoreName, { keyPath: idKeyPathName, autoIncrement: true });
	  const createdUrlIndex = websitesStore.createIndex("by_url", "url", { unique: true });

	  // remove later
	  store.put({task: "test task 1", createdAt: Date.now()});
	  store.put({task: "test task 2", createdAt: Date.now()});
	  store.put({task: "test task 3", createdAt: Date.now()});

	  websitesStore.put({url: "youtube.com"});
	  websitesStore.put({url: "itch.io"});
	};

	request.onerror = function(event) {
	  reject(event.target.error)
	}
	
	request.onsuccess = async function(event) {
	  const db = request.result;
	  resolve(db);
	};
  })
}

// TODO: now I
const tabsPromise = browser.tabs.query({active: true});

let dbPromise = connectToDb();

function getTasks(db) {
  return new Promise(function (resolve, reject) {
	const tx = db.transaction(tasksStoreName, "readonly");
	const store = tx.objectStore(tasksStoreName);
	
	const request = store.getAll();

	request.onsuccess = (function(event) {
	  resolve(event.target.result);
	})
	
	request.onerror = (function(event) { reject(event.target.error) });
  })
}


function getWebsites(db) {
  return new Promise(function (resolve, reject) {
	const tx = db.transaction(websitesStoreName, "readonly");
	const store = tx.objectStore(websitesStoreName);
	
	const request = store.getAll();

	request.onsuccess = (function(event) {
	  resolve(event.target.result);
	})
	
	request.onerror = (function(event) { reject(event.target.error) });
  })
}

function saveTask(db, taskDescription, createdAt) {
  return new Promise(function (resolve, reject) {
	const tx = db.transaction(tasksStoreName, "readwrite");
	const store = tx.objectStore(tasksStoreName);
	
	const request = store.put({task: taskDescription, createdAt: createdAt});

	request.onsuccess = (function(event) {
	  resolve(event.target.result);
	})
	
	request.onerror = (function(event) { reject(event.target.error) });
  })
}

function deleteTask(db, taskId) {
  return new Promise(function (resolve, reject) {
	const tx = db.transaction(tasksStoreName, "readwrite");
	const store = tx.objectStore(tasksStoreName);
	
	const request = store.delete(taskId);

	request.onsuccess = (function(event) {
	  resolve({ok: true});
	})
	
	request.onerror = (function(event) {
	  reject(event.target.error); // TODO: error handling
	});
  })
}

function saveWebsite(db, url) {
  return new Promise(function (resolve, reject) {
	const tx = db.transaction(websitesStoreName, "readwrite");
	const store = tx.objectStore(websitesStoreName);
	
	const request = store.put({url: url});

	request.onsuccess = (function(event) {
	  resolve(event.target.result);
	})
	
	request.onerror = (function(event) { reject(event.target.error) });
  })
}


function deleteWebsite(db, websiteId) {
  return new Promise(function (resolve, reject) {
	const tx = db.transaction(websitesStoreName, "readwrite");
	const store = tx.objectStore(websitesStoreName);
	
	const request = store.delete(websiteId);

	request.onsuccess = (function(event) {
	  resolve({ok: true});
	})
	
	request.onerror = (function(event) {
	  reject(event.target.error); // TODO: error handling
	});
  })
}

browser.runtime.onMessage.addListener(async (message) => {
  const db = await dbPromise;
  
  if (message.type === "getTasks") {
    const tasks = await getTasks(db).catch(err => { console.error(err); return []; });
	return tasks;
  }

  if (message.type === "getWebsites") {
    const websites = await getWebsites(db).catch(err => { console.error(err); return []; });
	return websites;
  }

  if (message.type === "saveTask") {
	const taskDescription = message.value;
	if (!taskDescription) {
	  return new Error("missing task description");
	}
	const createdAt = Date.now();
	const result = await saveTask(db, taskDescription, createdAt)
	  .then(() => {return {ok: true}})
	  .catch(err => {
		console.error(err);
		return {ok: false};
	  });

	if (result.ok) updateTasks();
	
	return result;
  }

  if (message.type === "saveWebsite") {
	const url = message.url;
	if (!url) {
	  return new Error("missing website url");
	}
    const result = await saveWebsite(db, url)
	  .then(() => {return {ok: true}})
	  .catch(err => {
		console.error(err);
		return {ok: false};
	  });

	if (result.ok) updateWebsites();

	return result;
  }

  if (message.type === "deleteTask") {
	const taskId = message.value;
	if (!taskId) {
	  return new Error("missing task id");
	}

    const result = await deleteTask(db, taskId)
	  .then(() => {return {ok: true}})
	  .catch(err => {
		console.error(err);
		return {ok: false};
	  });

	if (result.ok) updateTasks();

	return result;
  }

  if (message.type === "deleteWebsite") {
	const websiteId = message.value;
	if (!websiteId) {
	  return new Error("missing website id");
	}

    const result = await deleteWebsite(db, websiteId)
	  .then(() => {return {ok: true}})
	  .catch(err => {
		console.error(err);
		return {ok: false};
	  });

	if (result.ok) updateWebsites();

	return result;
  }
});

async function updateWebsites() {
  const db = await dbPromise;

  const tabs = await browser.tabs.query({
	active: true
  });

  const websites = await getWebsites(db).catch(err => {
	console.error(err);
	return null;
  });

  tabs.forEach(tab => browser.tabs.sendMessage(tab.id, {type: "updateWebsites", data: websites}).catch(() => null)); // retrn null to avoid "could not establish connection" error when pop-up is not shown
}

async function updateTasks() {
  const db = await dbPromise;

  const tabs = await browser.tabs.query({
	active: true
  });

  const tasks = await getTasks(db).catch(err => {
	console.error(err);
	return null;
  });

  tabs.forEach(tab => browser.tabs.sendMessage(tab.id, {type: "updateTasks", data: tasks}).catch(() => null)); // retrn null to avoid "could not establish connection" error when pop-up is not shown
}
