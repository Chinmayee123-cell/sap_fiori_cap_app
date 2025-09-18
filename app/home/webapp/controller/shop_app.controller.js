
sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageBox",
    "sap/ui/core/Fragment",
    "sap/m/MessageToast",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    'sap/ui/core/util/MockServer',
	'sap/ui/model/json/JSONModel',
	'sap/ui/model/odata/v2/ODataModel'
], function (Controller, MessageBox, Fragment, MessageToast, Filter, FilterOperator,MockServer, JSONModel, ODataModel) {
    "use strict";

    return Controller.extend("home.controller.shop_app", {
        _oSelectedContext: null,
        _oActionSheet: null,

        onCollapseExpandPress: function () {
            const oSideNavigation = this.byId("sideNavigation"),
                bExpanded = oSideNavigation.getExpanded();
            oSideNavigation.setExpanded(!bExpanded);
        },

        onInit: function () {
            
        },

        submit: function () {
            var oModel = this.getView().getModel();

            var sSoNumber = this.getView().byId("_IDGenInput10").getValue();
            var sOrderDate = this.getView().byId("_IDGenInput1").getValue();
            var sCustomerName = this.getView().byId("_IDGenInput3").getValue();
            var sCustomerNumber = this.getView().byId("_IDGenInput4").getValue();
            var sPoNumber = this.getView().byId("_IDGenInput2").getValue();
            var sInquiryNumber = this.getView().byId("_IDGenInput5").getValue();
            var sTotalOrderItems = this.getView().byId("_IDGenInput").getValue();

            // Check if all fields are filled before submitting
            if (!sSoNumber || !sOrderDate || !sCustomerName || !sCustomerNumber || !sPoNumber || !sInquiryNumber || !sTotalOrderItems) {
                MessageBox.error("Please fill all required fields.");
                return;
            }

            var oContext = oModel.bindList("/SalesOrders").create({
                "soNumber": sSoNumber,
                "orderDatee": sOrderDate,
                "customerName": sCustomerName,
                "customerNumber": sCustomerNumber,
                "poNumber": sPoNumber,
                "inquiryNumber": sInquiryNumber,
                "totalOrderItems": sTotalOrderItems
            });

            oContext.created().then(() => {
                MessageBox.success("Product added successfully");
                // Clear the input fields using their original IDs
                this.getView().byId("_IDGenInput10").setValue(null);
                this.getView().byId("_IDGenInput1").setValue(null);
                this.getView().byId("_IDGenInput3").setValue(null);
                this.getView().byId("_IDGenInput4").setValue(null);
                this.getView().byId("_IDGenInput2").setValue(null);
                this.getView().byId("_IDGenInput5").setValue(null);
                this.getView().byId("_IDGenInput").setValue(null);
            }).catch((err) => {
                MessageBox.error("Error adding new product: " + err.message);
            });
        },
        onHome: function(){
              this.hideAllPanels();
            var oPanel = this.byId("_IDGenPanel");
            if (oPanel) {
                oPanel.setVisible(true);
            }
        },

        onView: function () {
            this.hideAllPanels();
            var oPanel = this.byId("_IDGenPanel");
            if (oPanel) {
                oPanel.setVisible(true);
            }
        },

        onCreate: function () {
            this.hideAllPanels();
            var oPanel = this.byId("_IDGenPanel1");
            if (oPanel) {
                oPanel.setVisible(true);
            }
        },

        onEdit: function () {
            this.hideAllPanels();
            var oPanel = this.byId("_IDGenPanel10");
            if (oPanel) {
                oPanel.setVisible(true);
            }
        },

        hideAllPanels: function () {
            var oPanel1 = this.byId("_IDGenPanel1");
            var oPanel = this.byId("_IDGenPanel");
            var oPanel100 = this.byId("_IDGenPanel10");
            if (oPanel1) {
                oPanel1.setVisible(false);
            }
            if (oPanel) {
                oPanel.setVisible(false);
            }
            if (oPanel100) {
                oPanel100.setVisible(false);
            }
        },

        onActionPressed: function (oEvent) {
            var oButton = oEvent.getSource();
         
            this._oSelectedContext = oButton.getBindingContext();

            if (!this._oActionSheet) {
                Fragment.load({
                    id: this.getView().getId(),
                    name: "home.view.ActionSheet",
                    controller: this
                }).then(function (oActionSheet) {
                    this._oActionSheet = oActionSheet;
                    this.getView().addDependent(this._oActionSheet);
                    this._oActionSheet.openBy(oButton);
                }.bind(this));
            } else {
                this._oActionSheet.openBy(oButton);
            }
        },

        onDeletePress: function () {
            var oContext = this._oSelectedContext;
         
            // Check if a context is selected
            if (!oContext) {
                MessageBox.error("No item selected for deletion.");
                return;
            }

            var sSoNumber = oContext.getProperty("soNumber");
            MessageBox.confirm("Are you sure you want to delete this record for Sales Order: " + sSoNumber + "?", {
                actions: [MessageBox.Action.YES, MessageBox.Action.NO],
                onClose: function (oAction) {
                    if (oAction === MessageBox.Action.YES) {
                        // The `delete` method returns a promise in OData V4.
                        oContext.delete("$direct").then(function () {
                            MessageToast.show("Item deleted successfully");
                        }).catch(function (oError) {
                            MessageBox.error("Error deleting the record: " + (oError.message || "Unknown Error"));
                        });
                    }
                }
            });
        },

        onEditPress: function () {
            var that = this;
            var oData = that._oSelectedContext.getObject();
            that.hideAllPanels(); // Hide panels to show the edit screen.

            if (!oData) {
                MessageToast.show("No item selected for editing.");
                return;
            }

            MessageToast.show("Loading data for Sales Order: " + oData.soNumber);

            var product_model = that.getOwnerComponent().getModel();
            let aFilters = [
                new Filter("soNumber", FilterOperator.EQ, oData.soNumber)
            ];

            let oBinding = product_model.bindList("/SalesOrders");
            oBinding.filter(aFilters);

            // Using requestContexts instead of requestContext for correctness.
            oBinding.requestContexts().then(function (aContexts) {
                if (aContexts.length > 0) {
                    aContexts.forEach(function (oContext) {
                        let oUser = oContext.getObject();
                        // Populate the form fields with the selected object's data
                        that.getView().byId("_IDGenInput100").setValue(oUser.soNumber);
                        that.getView().byId("_IDGenInput1000").setValue(oUser.orderDatee);
                        that.getView().byId("_IDGenInput30").setValue(oUser.customerName);
                        that.getView().byId("_IDGenInput40").setValue(oUser.customerNumber);
                        that.getView().byId("_IDGenInput20").setValue(oUser.poNumber);
                        that.getView().byId("_IDGenInput50").setValue(oUser.inquiryNumber);
                        that.getView().byId("_IDGenInput00").setValue(oUser.totalOrderItems);

                        that.byId("_IDGenPanel10").setVisible(true);
                    });
                }
            }).catch(function (oError) {
                MessageBox.error("Error fetching data for editing: " + oError.message);
            });
        },
        UpdateItem: function () {
    var that = this;
    var oContext = this._oSelectedContext;

    // Check if a context is selected
    if (!oContext) {
        MessageBox.error("No item selected for update.");
        return;
    }

    // Get the updated values from the input fields
    var sSoNumber = this.getView().byId("_IDGenInput100").getValue();
    var sOrderDate = this.getView().byId("_IDGenInput1000").getValue();
    var sCustomerName = this.getView().byId("_IDGenInput30").getValue();
    var sCustomerNumber = this.getView().byId("_IDGenInput40").getValue();
    var sPoNumber = this.getView().byId("_IDGenInput20").getValue();
    var sInquiryNumber = this.getView().byId("_IDGenInput50").getValue();
    var sTotalOrderItems = this.getView().byId("_IDGenInput00").getValue();

    // Check if the input fields are not empty before proceeding
    if (!sSoNumber || !sOrderDate || !sCustomerName || !sCustomerNumber || !sPoNumber || !sInquiryNumber || !sTotalOrderItems) {
        MessageBox.error("Please fill all required fields before updating.");
        return;
    }

    // Use the getBindingContext() to get the correct context for update
    var oModel = this.getView().getModel();
    var oObject = this._oSelectedContext.getObject();

    // Set the new property values on the context
    this._oSelectedContext.setProperty("soNumber", sSoNumber);
    this._oSelectedContext.setProperty("orderDatee", sOrderDate);
    this._oSelectedContext.setProperty("customerName", sCustomerName);
    this._oSelectedContext.setProperty("customerNumber", sCustomerNumber);
    this._oSelectedContext.setProperty("poNumber", sPoNumber);
    this._oSelectedContext.setProperty("inquiryNumber", sInquiryNumber);
    this._oSelectedContext.setProperty("totalOrderItems", sTotalOrderItems);

    // Call submitBatch on the model to send the update request to the backend
    oModel.submitBatch("$auto").then(function () {
        MessageToast.show("Item updated successfully");
        that.hideAllPanels(); // Hide the edit panel after successful update
    }).catch(function (oError) {
        MessageBox.error("Error updating the record: " + (oError.message || "Unknown Error"));
    });
}
    });
});