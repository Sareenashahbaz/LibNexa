const Payment = require("../models/paymentModel");



/*
    Create payment request
    Status remains Pending
*/
const createPayment = (req, res) => {

    const {
        fine_id,
        member_id,
        amount,
        payment_method
    } = req.body;



    if (
        !fine_id ||
        !member_id ||
        !amount ||
        !payment_method
    ) {

        return res.status(400).json({
            message: "All payment details are required"
        });

    }



    Payment.createPayment(
        fine_id,
        member_id,
        amount,
        payment_method,

        (err, result) => {


            if (err) {

                return res.status(500).json({
                    message: "Payment creation failed",
                    error: err
                });

            }



            res.status(201).json({

                message:
                "Payment initiated successfully",

                payment_id:
                result.insertId

            });


        }

    );


};





/*
    Complete payment
    Demo payment success
*/
const completePayment = (req, res) => {

    const paymentId = req.params.id;


    Payment.getPaymentById(
        paymentId,

        (err, payment)=>{


            if(err){

                return res.status(500).json({
                    message:"Error finding payment",
                    error:err
                });

            }


            if(payment.length === 0){

                return res.status(404).json({
                    message:"Payment not found"
                });

            }



            Payment.completePayment(
                paymentId,

                (err)=>{


                    if(err){

                        return res.status(500).json({
                            message:"Payment completion failed",
                            error:err
                        });

                    }



                    const fineId =
                    payment[0].fine_id;



                    const sql = `
                        UPDATE fines
                        SET paid_status='Paid'
                        WHERE fine_id=?
                    `;



                    const db =
                    require("../config/db");



                    db.query(
                        sql,
                        [fineId],
                        (err)=>{


                            if(err){

                                return res.status(500).json({

                                    message:
                                    "Fine update failed",

                                    error:err

                                });

                            }



                            res.json({

                                message:
                                "Payment completed and fine cleared successfully"

                            });


                        }
                    );

                }
            );


        }
    );


};





/*
    Member payment history
*/
/*
    Member payment history
*/
const getMemberPayments = (req, res) => {

    const userId = req.user.user_id;

    const Member = require("../models/memberModel");


    Member.getMemberByUserId(
        userId,

        (err, member) => {

            if (err) {

                return res.status(500).json({
                    message: "Error finding member profile",
                    error: err
                });

            }


            if (member.length === 0) {

                return res.status(404).json({
                    message: "Member profile not found"
                });

            }


            const memberId = member[0].member_id;


            Payment.getPaymentsByMember(

                memberId,

                (err, results) => {


                    if (err) {

                        return res.status(500).json({
                            message: "Error fetching payments",
                            error: err
                        });

                    }


                    res.json(results);


                }

            );


        }

    );


};




module.exports = {

    createPayment,
    completePayment,
    getMemberPayments

};