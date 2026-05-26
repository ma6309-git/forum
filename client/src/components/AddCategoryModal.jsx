import React, { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Typography,
} from "@mui/material";
import { useDispatch } from "react-redux";
import { createCategory } from "../features/forum/forumSlice";

const AddCategoryModal = ({
  open,
  handleClose,
  parentId = null,
  parentName = "",
  onSuccess,
}) => {
  const [name, setName] = useState("");
  const dispatch = useDispatch();

  const handleSubmit = () => {
    if (!name.trim()) return;
    dispatch(createCategory({ name, parentId }));
    if (onSuccess) onSuccess();
    setName("");
    handleClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="xs"
      PaperProps={{ sx: { borderRadius: "24px", p: 1 } }}
    >
      <DialogTitle>
        <Typography
          sx={{
            fontWeight: "900",
            fontSize: "1.4rem",
            textAlign: "center",
            color: "#202124",
            letterSpacing: "-0.5px",
          }}
        >
          {parentId ? "הוספת תת נושא" : "נושא חדש"}
        </Typography>
      </DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          margin="dense"
          label="מה שם הנושא?"
          fullWidth
          variant="outlined"
          value={name}
          onChange={(e) => setName(e.target.value)}
          sx={{ mt: 1, "& .MuiOutlinedInput-root": { borderRadius: "15px" } }}
        />
      </DialogContent>
      <DialogActions sx={{ p: 3, justifyContent: "center", gap: 2 }}>
        <Button
          onClick={handleClose}
          sx={{ color: "#70757a", fontWeight: "bold" }}
        >
          ביטול
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={!name}
          sx={{
            borderRadius: "12px",
            px: 5,
            py: 1,
            fontWeight: "bold",
            boxShadow: "none",
          }}
        >
          שמור
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddCategoryModal;
