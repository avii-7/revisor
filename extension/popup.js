import { getLeetCodeProblemUrl } from "./leetcode.js";
import {
  createProblem,
  findSavedProblem,
  getProblemEditUrl,
  libraryUrl,
  ProblemMetadataError,
  signInUrl,
  updateProblemMetadata,
  SignInRequiredError,
  RevisorUnavailableError,
} from "./revisor-service.js";

const status = document.querySelector("#status");
const saveButton = document.querySelector("#save");
const link = document.querySelector("#link");
const updateButton = document.querySelector("#update");

function showLink(url, label) {
  link.href = url;
  link.textContent = label;
  link.hidden = false;
}

function showSignIn() {
  status.textContent = "Sign in to Revisor, then reopen this popup.";
  saveButton.hidden = true;
  updateButton.hidden = true;
  showLink(signInUrl, "Sign in to Revisor");
}

function showSavedProblem(id, problemUrl) {
  status.textContent = "This problem is already saved.";
  saveButton.hidden = true;
  showLink(getProblemEditUrl(id), "Go to problem");
  updateButton.onclick = () => void updateSavedProblem(id, problemUrl);
  updateButton.hidden = false;
}

async function updateSavedProblem(id, problemUrl) {
  if (updateButton.disabled) return;

  updateButton.disabled = true;
  status.textContent = "Updating problem…";

  try {
    if (await updateProblemMetadata(problemUrl)) {
      status.textContent = "Problem updated.";
    } else {
      const savedId = await checkSavedProblem(problemUrl);
      if (savedId === id) status.textContent = "Couldn’t confirm the update. Try again.";
    }
  } catch (error) {
    if (error instanceof SignInRequiredError) {
      showSignIn();
      link.focus();
      return;
    }
    status.textContent = error instanceof ProblemMetadataError ? error.message : "Couldn’t confirm the update. Try again.";
  } finally {
    updateButton.disabled = false;
  }
}

async function saveProblem(problemUrl) {
  if (saveButton.disabled) return;

  saveButton.disabled = true;
  status.textContent = "Saving problem…";

  try {
    const result = await createProblem(problemUrl);
    if (result.duplicate) {
      showSavedProblem(result.id, problemUrl);
    } else {
      saveButton.hidden = true;
      status.textContent = "Problem added.";
      if (result.id) {
        showLink(getProblemEditUrl(result.id), "Open in Revisor");
      } else {
        showLink(libraryUrl, "Open problem library");
      }
    }
    link.focus();
  } catch (error) {
    if (error instanceof ProblemMetadataError) {
      status.textContent = error.message;
      saveButton.disabled = false;
      return;
    }
    if (error instanceof SignInRequiredError) {
      showSignIn();
      link.focus();
      return;
    }

    status.textContent = "Couldn’t confirm the save. Check your Revisor library before trying again.";
    saveButton.hidden = true;
    showLink(libraryUrl, "Open problem library");
    link.focus();
  }
}

async function checkSavedProblem(problemUrl) {
  saveButton.hidden = true;
  updateButton.hidden = true;
  link.hidden = true;
  status.textContent = "Checking whether this problem is saved…";

  try {
    const id = await findSavedProblem(problemUrl);
    if (id) {
      showSavedProblem(id, problemUrl);
      return id;
    }
    status.textContent = "";
    saveButton.disabled = false;
    saveButton.hidden = false;
    saveButton.onclick = () => void saveProblem(problemUrl);
  } catch (error) {
    if (error instanceof SignInRequiredError) {
      showSignIn();
      return;
    }

    if (error instanceof RevisorUnavailableError) {
      status.textContent = "Revisor’s API is currently unavailable. Try again when the service is back online.";
      return;
    }

    status.textContent = "Couldn’t check whether this problem is saved. Close this popup and try again.";
  }
}

async function initialize() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const problemUrl = getLeetCodeProblemUrl(tab?.url);
  if (!problemUrl) {
    status.textContent = "Open a LeetCode problem to add it to Revisor.";
    return;
  }

  await checkSavedProblem(problemUrl);
}

initialize().catch(() => {
  status.textContent = "Couldn’t read the current tab. Reopen the popup from a LeetCode problem.";
});
