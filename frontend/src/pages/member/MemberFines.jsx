import { useEffect, useState } from "react";

import Card from "../../components/ui/Card";
import Loader from "../../components/ui/Loader";

import memberPortalService from "../../services/memberPortalService";
import api from "../../services/api";
import { useFeedback } from "../../context/FeedbackContext";

import "./MemberFines.css";


function MemberFines() {

  const [fines, setFines] = useState([]);
  const [member, setMember] = useState(null);

  const [loading, setLoading] = useState(true);

  const [selectedFine, setSelectedFine] = useState(null);

  const [paymentMethod, setPaymentMethod] =
    useState("JazzCash");

  const [processing, setProcessing] =
    useState(false);
  const { notify } = useFeedback();


  /*
    Backend server used for stored book images.
  */

  const API_BASE_URL =
    "http://localhost:5000";


  /*
    Build complete book-cover URL.
  */

  const getBookCoverUrl = (coverImage) => {

    if (!coverImage) {
      return null;
    }


    if (
      coverImage.startsWith("http://") ||
      coverImage.startsWith("https://")
    ) {
      return coverImage;
    }


    const normalizedPath =
      coverImage.startsWith("/")
        ? coverImage
        : `/${coverImage}`;


    return `${API_BASE_URL}${normalizedPath}`;

  };


  /*
    Load fines + member profile.
  */

  const loadData = async () => {

    try {

      const [
        fineData,
        profile
      ] = await Promise.all([

        memberPortalService.getFines(),

        memberPortalService.getProfile()

      ]);


      setFines(
        Array.isArray(fineData)
          ? fineData
          : []
      );


      setMember(profile);


    } catch (error) {

      console.error(
        "Failed loading fines",
        error
      );

      setFines([]);

    } finally {

      setLoading(false);

    }

  };


  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      await loadData();
      if (cancelled) return;
    };
    load();
    return () => { cancelled = true; };
  }, []);


  /*
    Total fines.
  */

  const totalFine =
    fines.reduce(
      (sum, item) =>
        sum + Number(item.fine_amount || 0),
      0
    );


  /*
    Unpaid fines.
  */

  const unpaidFine =
    fines
      .filter(
        (item) =>
          item.paid_status === "Unpaid"
      )
      .reduce(
        (sum, item) =>
          sum + Number(item.fine_amount || 0),
        0
      );


  /*
    Complete payment.
  */

  const handlePayment = async () => {

    try {

      setProcessing(true);


      const response =
        await api.post(
          "/payments/create",
          {
            fine_id:
              selectedFine.fine_id,

            member_id:
              member.member_id,

            amount:
              selectedFine.fine_amount,

            payment_method:
              paymentMethod
          }
        );


      await api.put(
        `/payments/complete/${response.data.payment_id}`
      );


      notify("Payment completed successfully.");


      setSelectedFine(null);


      await loadData();


    } catch (error) {

      console.error(
        "Payment failed",
        error.response?.data || error
      );


      notify(error.response?.data?.message || "Payment failed.", "error");


    } finally {

      setProcessing(false);

    }

  };


  return (

    <section className="resource-page">


      {/* ===============================
          Fine Summary
      =============================== */}

      <div className="fine-summary">


        <div className="fine-box">

          <span>
            Total Fines
          </span>

          <strong>
            Rs. {totalFine.toLocaleString()}
          </strong>

        </div>


        <div className="fine-box unpaid">

          <span>
            Pending Payment
          </span>

          <strong>
            Rs. {unpaidFine.toLocaleString()}
          </strong>

        </div>


      </div>


      <Card>


        {loading ? (

          <Loader text="Loading fines..." />

        ) : fines.length === 0 ? (

          <div className="empty-fine">

            <h3>
              No fines found
            </h3>

            <p>
              You have no fines.
            </p>

          </div>

        ) : (

          <div className="fine-grid">


            {fines.map((fine) => {

              const coverUrl =
                getBookCoverUrl(
                  fine.cover_image
                );


              return (

                <div
                  className="fine-card"
                  key={fine.fine_id}
                >


                  {/* ===============================
                      Book Cover
                  =============================== */}

                  <div className="fine-book-cover">

                    {coverUrl && (

                      <img
                        src={coverUrl}
                        alt={`${fine.title} cover`}
                        className="fine-book-cover-image"

                        onError={(e) => {

                          e.currentTarget.style.display =
                            "none";

                        }}

                      />

                    )}

                  </div>


                  {/* ===============================
                      Fine Header
                  =============================== */}

                  <div className="fine-header">


                    <h3>
                      {fine.title}
                    </h3>


                    <span
                      className={
                        fine.paid_status === "Paid"
                          ? "paid"
                          : "unpaid"
                      }
                    >

                      {fine.paid_status}

                    </span>


                  </div>


                  {/* ===============================
                      Fine Details
                  =============================== */}

                  <div className="fine-details">


                    <p>

                      Fine Amount

                      <strong>
                        Rs.{" "}
                        {Number(
                          fine.fine_amount || 0
                        ).toLocaleString()}
                      </strong>

                    </p>


                    <p>

                      Created

                      <strong>

                        {new Date(
                          fine.created_at
                        ).toLocaleDateString()}

                      </strong>

                    </p>


                  </div>


                  {/* ===============================
                      Payment Button
                  =============================== */}

                  {fine.paid_status === "Unpaid" && (

                    <button
                      className="pay-btn"

                      onClick={() =>
                        setSelectedFine(fine)
                      }
                    >

                      Pay Now

                    </button>

                  )}


                </div>

              );

            })}


          </div>

        )}


      </Card>


      {/* ===============================
          Payment Modal
      =============================== */}

      {selectedFine && (

        <div className="payment-overlay">


          <div className="payment-modal">


            <h2>
              Pay Fine
            </h2>


            <p>

              Book:

              <strong>
                {selectedFine.title}
              </strong>

            </p>


            <p>

              Amount:

              <strong>
                Rs.{" "}
                {selectedFine.fine_amount}
              </strong>

            </p>


            <select
              value={paymentMethod}

              onChange={(e) =>
                setPaymentMethod(
                  e.target.value
                )
              }
            >

              <option>
                JazzCash
              </option>

              <option>
                Easypaisa
              </option>

              <option>
                Card
              </option>

            </select>


            <button
              className="pay-btn"

              onClick={handlePayment}

              disabled={processing}
            >

              {processing
                ? "Processing..."
                : "Confirm Payment"}

            </button>


            <button
              className="cancel-btn"

              onClick={() =>
                setSelectedFine(null)
              }
            >

              Cancel

            </button>


          </div>


        </div>

      )}


    </section>

  );

}


export default MemberFines;