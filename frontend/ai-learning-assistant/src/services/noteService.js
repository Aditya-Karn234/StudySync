import axiosInstance from '../utils/axiosInstance';
import { API_PATHS } from '../utils/apiPaths';

const getNote = async (documentId) => {
  const response = await axiosInstance.get(API_PATHS.NOTES.GET_NOTE(documentId));
  return response.data?.data;
};

const saveNote = async (documentId, content) => {
  const response = await axiosInstance.put(API_PATHS.NOTES.SAVE_NOTE(documentId), { content });
  return response.data?.data;
};

const noteService = { getNote, saveNote };
export default noteService;
