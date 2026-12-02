const fs = require("fs");
const path = require("path");

exports.getFileNameFromUrl = (filePath) => {
  try {
    const url = new URL(filePath);
    const fileName = path.basename(url.pathname);

    return fileName;
  } catch (error) {
    console.error("Invalid URL:", error);

    return null;
  }
};

exports.deleteFile = (fileName) => {
  return new Promise((resolve, reject) => {
    if (!fileName) {
      return reject();
    }

    const filePath = path.join(__dirname, "../uploads", fileName);

    fs.access(filePath, fs.constants.F_OK, (error) => {
      if (error) {
        console.error("File does not exists: ", filePath);
        return resolve();
      }
    });

    fs.unlink(filePath, (error) => {
      if (error) {
        console.error("Error deleting file:", error);
        return reject(error);
      } else {
        console.log("File deleted successfully.");

        return resolve();
      }
    });
  });
};
