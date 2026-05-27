sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/routing/History"
], function (
    Controller,
    JSONModel,
    History
) {
    "use strict";

    return Controller.extend("com.fiori.ztask.controller.View2", {

        onInit: function () {

            var oModel = new JSONModel({

                items: [],
                orderNo: ""

            });

            this.getView().setModel(oModel, "itemModel");

            this.getOwnerComponent().getRouter().getRoute("RouteView2").attachPatternMatched(this.onObjectMatched, this);
        },

        onObjectMatched: function (oEvent) {

            var sOrderNo = oEvent.getParameter("arguments").Ono;
            this.getView().getModel("itemModel").setProperty("/orderNo", sOrderNo);
            this.loadItems(sOrderNo);
        },

        loadItems: function (sOrderNo) {
            var oODataModel = this.getOwnerComponent().getModel("odata");

            var sPath = "/ORDERDETAILSSet('" + sOrderNo + "')";

            this.getView().setBusy(true);
            oODataModel.read(sPath, {
                urlParameters: {
                    "$expand": "HEADERTOITEM"
                },

                success: function (oData) {
                    this.getView().setBusy(false);
                    this.getView().getModel("itemModel").setProperty("/items", oData.HEADERTOITEM.results);
                }.bind(this),

                error: function () {
                    this.getView().setBusy(false);
                }.bind(this)
            });
        },

        onNavBack: function () {
            var oHistory = History.getInstance();
            var sPreviousHash = oHistory.getPreviousHash();

            if (sPreviousHash !== undefined) {
                window.history.go(-1);
            } else {

                this.getOwnerComponent().getRouter().navTo("RouteView1", {}, true);
            }
        }
    });
});