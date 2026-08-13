import { useEffect, useState } from "react";

import PageHeader from "../../layouts/PageHeader";
import Card from "../../components/ui/Card";
import Loader from "../../components/ui/Loader";

import memberPortalService from "../../services/memberPortalService";

import "./MemberPayments.css";


function MemberPayments() {

    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);


    const loadPayments = async () => {

        try {

            const data =
                await memberPortalService.getPayments();

            setPayments(
                Array.isArray(data)
                    ? data
                    : []
            );

        }
        catch (error) {

            console.error(
                "Failed loading payments",
                error
            );

            setPayments([]);

        }
        finally {

            setLoading(false);

        }

    };


    useEffect(() => {

        loadPayments();

    }, []);


    const totalPaid =
        payments.reduce(
            (sum, item) =>
                sum + Number(item.amount || 0),
            0
        );


    /*
     * Build book cover URL
     *
     * If cover_image already contains a complete URL,
     * use it directly.
     *
     * Otherwise use the backend server.
     */
    const getCoverUrl = (coverImage) => {

        if (!coverImage) {
            return null;
        }

        if (
            coverImage.startsWith("http://") ||
            coverImage.startsWith("https://")
        ) {
            return coverImage;
        }

        const cleanPath =
            coverImage.startsWith("/")
                ? coverImage
                : `/${coverImage}`;

        return `http://localhost:5000${cleanPath}`;
    };


    return (

        <section className="resource-page">


            <PageHeader

                title="Payment History"

                description="View your completed fine payments and transaction records."

            />


            {/* ================================
                PAYMENT SUMMARY
            ================================= */}

            <div className="payment-summary">


                <div className="payment-box">

                    <span>
                        Total Payments
                    </span>

                    <strong>
                        {payments.length}
                    </strong>

                </div>


                <div className="payment-box">

                    <span>
                        Total Paid
                    </span>

                    <strong>
                        Rs. {totalPaid.toLocaleString()}
                    </strong>

                </div>


            </div>


            {/* ================================
                PAYMENT HISTORY
            ================================= */}

            <Card>


                {loading ? (

                    <Loader text="Loading payments..." />

                ) : payments.length === 0 ? (

                    <div className="empty-payment">

                        <h3>
                            No payment history
                        </h3>

                        <p>
                            Your completed payments will appear here.
                        </p>

                    </div>

                ) : (

                    <div className="payment-list">


                        {payments.map((payment) => {

                            const coverUrl =
                                getCoverUrl(
                                    payment.cover_image
                                );


                            return (

                                <div

                                    className="payment-card"

                                    key={
                                        payment.payment_id
                                    }

                                >


                                    {/* =========================
                                        BOOK COVER
                                    ========================== */}

                                    <div className="payment-cover">

                                        {coverUrl ? (

                                            <img

                                                src={coverUrl}

                                                alt={
                                                    payment.title ||
                                                    "Book cover"
                                                }

                                                onError={(e) => {

                                                    e.currentTarget.style.visibility =
                                                        "hidden";

                                                }}

                                            />

                                        ) : null}

                                    </div>


                                    {/* =========================
                                        PAYMENT HEADER
                                    ========================== */}

                                    <div className="payment-header">


                                        <h3>
                                            {payment.title}
                                        </h3>


                                        <span className="completed">

                                            {payment.payment_status}

                                        </span>


                                    </div>


                                    {/* =========================
                                        PAYMENT DETAILS
                                    ========================== */}

                                    <div className="payment-details">


                                        <p>

                                            Amount

                                            <strong>
                                                Rs.{" "}
                                                {Number(
                                                    payment.amount || 0
                                                ).toLocaleString()}
                                            </strong>

                                        </p>


                                        <p>

                                            Method

                                            <strong>
                                                {payment.payment_method}
                                            </strong>

                                        </p>


                                        <p>

                                            Payment Date

                                            <strong>

                                                {payment.payment_date
                                                    ? new Date(
                                                        payment.payment_date
                                                    ).toLocaleDateString()
                                                    : "—"
                                                }

                                            </strong>

                                        </p>


                                    </div>


                                </div>

                            );

                        })}


                    </div>

                )}


            </Card>


        </section>

    );

}


export default MemberPayments;