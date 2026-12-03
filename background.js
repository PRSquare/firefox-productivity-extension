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
	const tx = db.transaction(tasksStoreName, "readwrtire");
	const store = tx.objectStore(tasksStoreName);
	
	const request = store.put({task: taskDescription, createdAt: createdAt});

	request.onsuccess = (function(event) {
	  resolve(event.target.result);
	})
	
	request.onerror = (function(event) { reject(event.target.error) });
  })
}


function saveWebsite(db, url) {
  return new Promise(function (resolve, reject) {
	const tx = db.transaction(websitesStoreName, "readwrtire");
	const store = tx.objectStore(websitesStoreName);
	
	const request = store.put({url: url});

	request.onsuccess = (function(event) {
	  resolve(event.target.result);
	})
	
	request.onerror = (function(event) { reject(event.target.error) });
  })
}


browser.runtime.onMessage.addListener(async (message) => {
  const db = await dbPromise;
  
  if (message.type === "getTasks") {
    const tasks = await getTasks(db).catch(err => { console.log(err); return []; });
	return tasks;
  }

  if (message.type === "getWebsites") {
    const websites = await getWebsites(db).catch(err => { console.log(err); return []; });
	return websites;
  }

  if (message.type === "saveTask") {
	const taskDescription = message.value;
	if (!taskDescription) {
	  return new Error("missing task description");
	}
	const createdAt = Date.now();
    return await saveTask(db, taskDescription, createdAt);
  }

  if (message.type === "saveWebsite") {
	const url = message.url;
	if (!taskDescription) {
	  return new Error("missing website url");
	}
    return await saveWebsite(db, url);
  }  
});
