sap.ui.define([
    "sap/ui/core/format/DateFormat"
], function (DateFormat) {

    "use strict";

    return {

        formatDate: function (oDate) {

            if (!oDate) {
                return "";
            }

            // Handle OData Date

            if (typeof oDate === "string") {

                if (oDate.indexOf("/Date") !== -1) {

                    oDate = new Date(
                        parseInt(
                            oDate.replace("/Date(", "")
                                 .replace(")/", "")
                        )
                    );
                } else {

                    oDate = new Date(oDate);
                }
            }

            var oDateFormat =
                DateFormat.getDateInstance({

                    pattern: "dd-MM-yyyy"
                });

            return oDateFormat.format(oDate);
        },

        paymentText: function (sValue) {

            switch (sValue) {

                case "C":
                    return "Cash";

                case "D":
                    return "Debit Card";

                case "N":
                    return "Net Banking";

                case "U":
                    return "UPI";

                default:
                    return sValue;
            }
        }
    };
});