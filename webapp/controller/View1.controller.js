sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "com/fiori/ztask/formatter/formatter"
], function (Controller, JSONModel, MessageToast, formatter) {
    "use strict";

    return Controller.extend("com.fiori.ztask.controller.View1", {
        formatter: formatter,
        onInit: function () {
            var oJSONModel = new JSONModel({
                headers: [],
                allHeaders: [],
                orderNumbers: [],
                payments: []
            });

            this.getView().setModel(oJSONModel, "headerModel");
            this.loadData();
        },

        loadData: function () {
            var oModel = this.getOwnerComponent().getModel("odata");
            oModel.read("/ORDERDETAILSSet", {
                success: function (oData) {
                    var aData = oData.results;

                    // SORT ASCENDING
                    aData.sort(function (a, b) {
                        return Number(a.Ono) - Number(b.Ono);
                    });
                    aData.forEach(function (oItem) {
                        oItem.editMode = false;
                    });
                    this.getView().getModel("headerModel").setProperty("/headers", aData);
                    this.getView().getModel("headerModel").setProperty("/allHeaders", aData);
                    this.setFilterData(aData);
                }.bind(this)
            });
        },

        setFilterData: function (aData) {
    var aOrders = [];
    var aPayments = [];

    // USING SET TO REMOVE DUPLICATES
    var oOrderSet = new Set();
    var oPaymentSet = new Set();

    aData.forEach(function (oItem) {
        // ORDER NUMBERS
        if (!oOrderSet.has(oItem.Ono)) {
            oOrderSet.add(oItem.Ono);
            aOrders.push({
                key: oItem.Ono,
                text: oItem.Ono
            });
        }

        // PAYMENT MODES
        if (!oPaymentSet.has(oItem.Pmtmd)) {
            oPaymentSet.add(oItem.Pmtmd);
            aPayments.push({
                key: oItem.Pmtmd,
                text: formatter.paymentText(oItem.Pmtmd)
            });
        }
    });

    // SORTING
    aOrders.sort(function (a, b) {
        return a.text.localeCompare(b.text);
    });

    var oModel = this.getView().getModel("headerModel");
    oModel.setProperty("/orderNumbers", aOrders);
    oModel.setProperty("/payments", aPayments);
},

        onSearch: function () {
    var sOrderNo = this.byId("cbOrderNo").getSelectedKey();
    var sPayment = this.byId("cbPayment").getSelectedKey();
    var aMulti = this.byId("mcPayment").getSelectedKeys();
    var aData = this.getView().getModel("headerModel").getProperty("/allHeaders");
    var aFiltered = aData.filter(function (oItem) {
        var bOrder = true;
        var bPayment = true;
        var bMulti = true;

        // ORDER FILTER
        if (sOrderNo) {
            bOrder = oItem.Ono === sOrderNo;
        }

        // PAYMENT FILTER
        if (sPayment) {
            bPayment = oItem.Pmtmd === sPayment;
        }

        // MULTI FILTER
        if (aMulti.length > 0) {
            bMulti = aMulti.includes(oItem.Pmtmd);
        }

        return bOrder && bPayment && bMulti;
    });

    this.getView().getModel("headerModel").setProperty("/headers", aFiltered);
},

        onClear: function () {
            this.byId("cbOrderNo").setSelectedKey("");
            this.byId("cbPayment").setSelectedKey("");
            this.byId("mcPayment").setSelectedKeys([]);

            var aAllData = this.getView().getModel("headerModel").getProperty("/allHeaders");
            this.getView().getModel("headerModel").setProperty("/headers", aAllData);
            MessageToast.show("Filters Cleared");
        },
        onPressOrder: function (oEvent) {

    var sOrderNo =
        oEvent.getSource()
            .getBindingContext("headerModel")
            .getObject().Ono;

    this.getOwnerComponent()
        .getRouter()
        .navTo("RouteView2", {

            Ono: sOrderNo
        });
},

        onEditSave: function (oEvent) {
    var oButton = oEvent.getSource();
    var oContext = oButton.getBindingContext("headerModel");
    var oData = oContext.getObject();
    var sPath = oContext.getPath();

    // ENTER EDIT MODE
    if (!oData.editMode) {
        this.getView().getModel("headerModel").setProperty(sPath + "/editMode", true);
    }

    // SAVE
    else {
        var oDate = oData.Odate;

        // Convert string to JS Date if needed
        if (!(oDate instanceof Date)) {
            oDate = new Date(oDate);
        }

        var oPayload = {
            Ono: oData.Ono,
            Odate: oDate,
            Pmtmd: oData.Pmtmd
        };

        var sODataPath =
            "/ORDERDETAILSSet('" + oData.Ono + "')";
        this.getOwnerComponent().getModel().update(sODataPath, oPayload, {

                success: function () {
                    MessageToast.show("Updated Successfully");
                    this.getView().getModel("headerModel").setProperty(sPath + "/editMode", false);
                }.bind(this),

                error: function (oError) {
                    console.log(oError);
                    MessageToast.show("Update Failed");
                }
            });
    }
}
    });
});