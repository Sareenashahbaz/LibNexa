import api from "./api";

/*
==================================================
CONTACT INQUIRY SERVICE
==================================================

Frontend API service for the LibNexa Contact
Inquiry Management System.

Backend routes:

Public:
- POST /api/contact-inquiries

Admin:
- GET  /api/contact-inquiries
- GET  /api/contact-inquiries/statistics/counts
- GET  /api/contact-inquiries/:id
- PUT  /api/contact-inquiries/:id

Librarian:
- GET  /api/contact-inquiries/assigned
- GET  /api/contact-inquiries/:id
- PUT  /api/contact-inquiries/:id

Authentication:
- GET /auth/librarians
==================================================
*/


/*
==================================================
PUBLIC — SUBMIT INQUIRY
==================================================
*/

export const submitInquiry = async (inquiryData) => {

  const response = await api.post(
    "/api/contact-inquiries",
    inquiryData
  );

  return response.data;
};


/*
==================================================
ADMIN — GET ALL INQUIRIES
==================================================
*/

export const getAllInquiries = async () => {

  const response = await api.get(
    "/api/contact-inquiries"
  );

  return response.data;
};


/*
==================================================
ADMIN — GET INQUIRY STATISTICS
==================================================
*/

export const getInquiryStatistics = async () => {

  const response = await api.get(
    "/api/contact-inquiries/statistics/counts"
  );

  return response.data;
};


/*
==================================================
ADMIN / LIBRARIAN — GET ONE INQUIRY
==================================================
*/

export const getInquiryById = async (inquiryId) => {

  const response = await api.get(
    `/api/contact-inquiries/${inquiryId}`
  );

  return response.data;
};


/*
==================================================
LIBRARIAN — GET ASSIGNED INQUIRIES
==================================================
*/

export const getAssignedInquiries = async () => {

  const response = await api.get(
    "/api/contact-inquiries/assigned"
  );

  return response.data;
};


/*
==================================================
ADMIN / LIBRARIAN — UPDATE INQUIRY
==================================================
*/

export const updateInquiry = async (
  inquiryId,
  inquiryData
) => {

  const response = await api.put(
    `/api/contact-inquiries/${inquiryId}`,
    inquiryData
  );

  return response.data;
};


/*
==================================================
ADMIN — GET ALL LIBRARIANS
==================================================

Backend:
GET /auth/librarians
==================================================
*/

export const getAllLibrarians = async () => {

  const response = await api.get(
    "/auth/librarians"
  );

  return response.data;
};


/*
==================================================
DEFAULT EXPORT
==================================================

Kept as well so existing components using:

import contactInquiryService from "...";

continue to work.
==================================================
*/

const contactInquiryService = {
  submitInquiry,
  getAllInquiries,
  getInquiryStatistics,
  getInquiryById,
  getAssignedInquiries,
  updateInquiry,
  getAllLibrarians,
};

export default contactInquiryService;