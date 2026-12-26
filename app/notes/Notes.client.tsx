"use client";

import { useState, useEffect } from "react";
import { fetchNotes } from "@/lib/api";
import type { Note } from "@/types/note";
import css from "./NotesPage.module.css";
import NoteList from "@/components/NoteList/NoteList";
import { useQuery } from "@tanstack/react-query";
import Pagination from "@/components/Pagination/Pagination";
import Modal from "@/components/Modal/Modal";
import SearchBox from "@/components/SearchBox/SearchBox";
import NoteForm from "@/components/NoteForm/NoteForm";

function NotesClient() {
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [modalIsOpen, setModalIsOpen] = useState<boolean>(false);

  const [query, setQuery] = useState<string>("");
  const [debouncedQuery, setDebouncedQuery] = useState<string>("");

  // ✅ debounce
  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedQuery(query);
    }, 400); // можно 300–500ms

    return () => clearTimeout(timeout);
  }, [query]);

  const { data } = useQuery<{ notes: Note[]; totalPages: number }>({
    queryKey: ["notes", currentPage, debouncedQuery],
    queryFn: () => fetchNotes(debouncedQuery, currentPage),
    refetchOnMount: false,
  });

  const onClose = () => {
    setModalIsOpen(false);
  };

  const openModal = () => {
    setModalIsOpen(true);
  };

  const totalPages = data?.totalPages ?? 1;

  return (
    <div className={css.app}>
      <header className={css.toolbar}>
        <SearchBox
          value={query}
          onChange={(value) => {
            setQuery(value);
            setCurrentPage(1);
          }}
        />
        {totalPages > 1 && (
          <Pagination
            totalPages={totalPages}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
          />
        )}
        <button className={css.button} onClick={openModal}>
          Create note +
        </button>
      </header>

      {modalIsOpen && (
        <Modal onClose={onClose}>
          <NoteForm onCancel={onClose} />
        </Modal>
      )}

      {data?.notes && data.notes.length > 0 && (
        <NoteList notes={data.notes} />
      )}
    </div>
  );
}

export default NotesClient;
