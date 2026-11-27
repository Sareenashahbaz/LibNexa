-- Staff-managed library identification photo. This is intentionally separate
-- from members.profile_image, which remains the member-owned personal image.
ALTER TABLE members
    ADD COLUMN official_photo VARCHAR(255) NULL AFTER profile_image;
