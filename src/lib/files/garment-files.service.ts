import { Directory, File, Paths } from "expo-file-system";

const ensureDirectory = (directory: Directory) => {
  if (!directory.exists) {
    directory.create({ intermediates: true });
  }
};

export const persistLocalImage = async (sourceUri: string, folder: string, fileName: string) => {
  const directory = new Directory(Paths.document, folder);
  ensureDirectory(directory);

  const destination = new File(directory, fileName);
  if (destination.exists) {
    destination.delete();
  }
  const source = new File(sourceUri);
  await source.copy(destination);
  return destination.uri;
};

export const writeBase64Image = async (base64: string, folder: string, fileName: string) => {
  const directory = new Directory(Paths.document, folder);
  ensureDirectory(directory);

  const destination = new File(directory, fileName);
  destination.create({ overwrite: true });
  await destination.write(base64, { encoding: "base64" });
  return destination.uri;
};

export const readFileAsBase64 = async (uri: string) => {
  const file = new File(uri);
  return file.base64();
};

export const deleteFolder = async (folder: string) => {
  const directory = new Directory(Paths.document, folder);
  if (directory.exists) {
    directory.delete();
  }
};
