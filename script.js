
// PART 1 - DATA FETCH FUNCTIONS

function fetchUserProfile(userId) {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        id: userId,
        name: "John Doe",
        email: "john@example.com",
        username: "johndoe"
      });
    }, 1000);
  });
}

function fetchUserPosts(userId) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const posts = [
        { postId: 1, userId, title: "Post One", content: "This is post one." },
        { postId: 2, userId, title: "Post Two", content: "This is post two." },
        { postId: 3, userId, title: "Post Three", content: "This is post three." }
      ];
      resolve(posts);
    }, 1500);
  });
}

// 30% random failure added
function fetchPostComments(postId) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {

      if (Math.random() < 0.3) {
        reject(new Error("Failed to fetch comments"));
        return;
      }

      const comments = [
        { commentId: 1, postId, username: "Alice", comment: "Nice post!" },
        { commentId: 2, postId, username: "Bob", comment: "Very helpful!" }
      ];

      resolve(comments);
    }, 2000);
  });
}


// PART 2 - SEQUENTIAL FETCH

async function fetchDataSequentially(userId) {
  console.log("Starting sequential fetch...");
  const startTime = Date.now();

  try {
    const user = await fetchUserProfile(userId);
    console.log("User profile retrieved");

    const posts = await fetchUserPosts(userId);
    console.log("Posts retrieved");

    for (let post of posts) {
      try {
        const comments = await fetchPostComments(post.postId);
        post.comments = comments;
        console.log(`Comments retrieved for post ${post.postId}`);
      } catch (error) {
        console.error(`Error fetching comments for post ${post.postId}`);
        post.comments = [];
      }
    }

    const endTime = Date.now();
    console.log(`Sequential fetch took ${endTime - startTime}ms`);

    return { user, posts };

  } catch (error) {
    console.error("Sequential fetch failed:", error.message);
  }
}


// PART 3 - PARALLEL FETCH

async function fetchDataInParallel(userId) {
  console.log("Starting parallel fetch...");
  const startTime = Date.now();

  try {

    const [user, posts] = await Promise.all([
      fetchUserProfile(userId),
      fetchUserPosts(userId)
    ]);

    console.log("User and posts retrieved simultaneously");

    const commentPromises = posts.map(post =>
      fetchPostComments(post.postId)
        .then(comments => {
          post.comments = comments;
        })
        .catch(() => {
          post.comments = [];
        })
    );

    await Promise.all(commentPromises);

    const endTime = Date.now();
    console.log(`Parallel fetch took ${endTime - startTime}ms`);

    return { user, posts };

  } catch (error) {
    console.error("Parallel fetch failed:", error.message);
  }
}


// PART 4 - DISPLAY FUNCTION

function displayResults(data, container) {
  container.innerHTML = "";

  if (!data) {
    container.innerHTML = "<p>No data available.</p>";
    return;
  }

  const userDiv = document.createElement("div");
  userDiv.innerHTML = `
    <h2>User Info</h2>
    <p><strong>Name:</strong> ${data.user.name}</p>
    <p><strong>Email:</strong> ${data.user.email}</p>
  `;
  container.appendChild(userDiv);

  data.posts.forEach(post => {
    const postDiv = document.createElement("div");
    postDiv.classList.add("post");

    postDiv.innerHTML = `
      <h3>${post.title}</h3>
      <p>${post.content}</p>
      <h4>Comments:</h4>
    `;

    if (post.comments && post.comments.length > 0) {
      post.comments.forEach(comment => {
        const commentDiv = document.createElement("div");
        commentDiv.classList.add("comment");
        commentDiv.innerHTML = `<strong>${comment.username}:</strong> ${comment.comment}`;
        postDiv.appendChild(commentDiv);
      });
    } else {
      postDiv.innerHTML += "<p class='comment'>No comments available.</p>";
    }

    container.appendChild(postDiv);
  });
}


// PART 5 - BUTTON EVENTS

const output = document.getElementById("output");

document.getElementById("sequentialBtn").addEventListener("click", async () => {
  output.innerHTML = "<p>Loading (Sequential)...</p>";
  const data = await fetchDataSequentially(1);
  displayResults(data, output);
});

document.getElementById("parallelBtn").addEventListener("click", async () => {
  output.innerHTML = "<p>Loading (Parallel)...</p>";
  const data = await fetchDataInParallel(1);
  displayResults(data, output);
});