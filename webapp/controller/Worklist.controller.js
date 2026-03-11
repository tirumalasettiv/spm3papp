/*global location history */
sap.ui.define([
	"spm3pa/ZFX_SPM3pApp/controller/BaseController",
	"sap/ui/model/json/JSONModel",
	"sap/ui/core/routing/History",
	"spm3pa/ZFX_SPM3pApp/model/formatter",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/m/Button",
	"sap/m/Dialog",
	"sap/m/Label",
	"sap/m/MessageBox",
	"sap/m/MessageToast",
	"sap/m/TextArea",
	"sap/ui/core/BusyIndicator",
	"sap/ui/core/Element"
], function (BaseController, JSONModel, History, formatter, Filter, FilterOperator, Button, Dialog, Label, MessageBox, MessageToast, TextArea, BusyIndicator, Element) {
	"use strict";
	var oGlobalModel;
	var that;
	return BaseController.extend("spm3pa.ZFX_SPM3pApp.controller.Worklist", {

		formatter: formatter,

		/* =========================================================== */
		/* lifecycle methods                                           */
		/* =========================================================== */

		/**
		 * Called when the worklist controller is instantiated.
		 * @public
		 */
		onInit: function () {
			that = this;
			//this.onrebindTable();

			var oRouter = this.getRouter();
			oRouter.getRoute("worklist").attachPatternMatched(this.onItemPress, this);

			//	this.onItemPress();
		},

		/* =========================================================== */
		/* event handlers                                              */
		/* =========================================================== */

		/**
		 * Triggered by the table's 'updateFinished' event: after new table
		 * data is available, this handler method updates the table counter.
		 * This should only happen if the update was successful, which is
		 * why this handler is attached to 'updateFinished' and not to the
		 * table's list binding's 'dataReceived' method.
		 * @param {sap.ui.base.Event} oEvent the update finished event
		 * @public
		 */
		onInitialise: function (oEvent) {
			//	oEvent.getSource().getTable().setSelectionMode("Single");
			//	oEvent.getSource().getTable().setVisibleRowCountMode("Auto");
			//	oEvent.getSource().getTable().setSelectionBehavior("RowOnly");
			this.onItemPress();
			//	oEvent.getSource().getTable().attachRowSelectionChange(this.onSelectionChange());

		},
		onItemPress: function () {
			this.getView().byId("smartTable_ResponsiveTable").getTable().removeSelections();
			this.onrebindTable();
		},
		onClear: function () {
			this.onrebindTable();
		},
		onrebindTable: function () {
			var oTable = this.getView().byId("smartTable_ResponsiveTable");
			oTable.rebindTable();
			this.getView().byId("idBtnApproveLanding").setVisible(false);
			this.getView().byId("idBtnRejectLanding").setVisible(false);
			this.getView().byId("btnView").setVisible(false);
		},
		onBeforeRebindTable: function (oEvent) {
			var mBindingParams = oEvent.getParameter("bindingParams");
			var sBuyingErp = this.getView().byId("foo")._getSelectedItemText();
			if (sBuyingErp !== "") {
				var UserFilter = new Filter("BuyingErp", FilterOperator.EQ, sBuyingErp);
				mBindingParams.filters.push(UserFilter);
			}
		},
		onPressViewDetail: function (oEvent) {
			var itemSelected = this.getView().byId("S1Table2").getSelectedItem();
			if (!itemSelected) {
				MessageBox.warning("Select the Request to Proceed");
			} else {
				oGlobalModel = this.getModel("globalModel");
				oGlobalModel.setProperty("/FromView", true);
				var sReqId = this.getView().byId("S1Table2").getSelectedContextPaths()[0].split("'")[1];
				this.getRouter().navTo("object", {
					objectId: sReqId
				});

			}
		},

		onSelectionChange: function (oEvent) {
			var aRowBinding = this.getView().byId("S1Table2");
			var sRowStatus = aRowBinding.getSelectedItem().getBindingContext().getObject().Status.toUpperCase();
			if (sRowStatus === "SUBMITTED" || sRowStatus === "VALIDATED") {//SPV Changes - Checking Status due to Validator changes in Approver Log table - CR 5500014075 - AKHAMIS1
				//SPV Changes - Begin - OData call to check the flag - CR 5500014075 - AKHAMIS1
				var sSpmReq = aRowBinding.getSelectedItem().getBindingContext().getObject().ZspmReq,
				oModel = this.getOwnerComponent().getModel(),
				sPath = oModel.createKey("/ApproveActionSet", {
					ZspmReq: sSpmReq,
					Status: sRowStatus
				});
				oModel.read(sPath, {
					success: function (oData) {
						if (oData.ActionFlag) {
							this.getView().byId("idBtnApproveLanding").setVisible(true);
							this.getView().byId("idBtnRejectLanding").setVisible(true);
						} else {
							this.getView().byId("idBtnApproveLanding").setVisible(false);
							this.getView().byId("idBtnRejectLanding").setVisible(false);
						}
					}.bind(this),
					error: function (oResponse) {}
				});
				//SPV Changes - End - OData call to check the flag - CR 5500014075 - AKHAMIS1
			} else {
				this.getView().byId("idBtnApproveLanding").setVisible(false);
				this.getView().byId("idBtnRejectLanding").setVisible(false);
			}
			this.getView().byId("btnView").setVisible(true);
		},
		onUpdateFinished: function (oEvent) {
			// update the worklist's object counter after the table update
			var sTitle,
				oTable = oEvent.getSource(),
				iTotalItems = oEvent.getParameter("total");
			// only update the counter if the length is final and
			// the table is not empty
			if (iTotalItems && oTable.getBinding("items").isLengthFinal()) {
				sTitle = this.getResourceBundle().getText("worklistTableTitleCount", [iTotalItems]);
			} else {
				sTitle = this.getResourceBundle().getText("worklistTableTitle");
			}
			this.getModel("worklistView").setProperty("/worklistTableTitle", sTitle);
		},
		onApproveBtnPress: function (oEvent) {
			var oApproveDialog;
			//	if (oEvent.getParameters().id.includes("idBtnApprove")) {
			oApproveDialog = new Dialog({
				title: "Approve Request",
				type: "Message",
				state: 'Success',
				content: [
					new Label({
						text: "Comment"
					}),
					new TextArea('confirmDialogArea', {
						maxLength: 500,
						liveChange: function (oEvent) {
							var sText = oEvent.getParameter('value');
							var sParent = oEvent.getSource().getParent();
							sParent.getBeginButton().setEnabled(sText.length > 0);
						},
						width: "100%"
					})

				],
				beginButton: new Button({
					text: 'Approve',
					press: function () {
						var sComments = Element.getElementById('confirmDialogArea').getValue();
						var sStatus = "APPROVED";
						that.onActionBtnPress(sComments, sStatus);
						oApproveDialog.close();
					}
				}),
				endButton: new Button({
					text: "Cancel",
					press: function () {
						oApproveDialog.close();
					}
				}),
				afterClose: function () {
					oApproveDialog.destroy();
				}
			});
			oApproveDialog.open();

		},
		onRejectBtnPress: function(oEvent) {
			var oApproveDialog;
			oApproveDialog = new Dialog({
				title: "Reject Request",
				type: "Message",
				state: 'Error',
				content: [
					new Label({
						text: "Comment"
					}),
					new TextArea('confirmDialogArea', {
						liveChange: function (oEvent) {
							var sText = oEvent.getParameter('value');
							var sParent = oEvent.getSource().getParent();
							//SPV Changes - CR 5500014810 - Begin - AKHAMIS1
							if (sText.length > 0) {
								sParent.getBeginButton().setEnabled(true);
							} else {
								sParent.getBeginButton().setEnabled(false);
							}
							//SPV Changes - CR 5500014810 - End - AKHAMIS1
						},
						width: "100%"
					})

				],
				beginButton: new Button({
					text: 'Deny',
					enabled: false,	//SPV Changes - CR 5500014810 - AKHAMIS1
					press: function () {
						var sComments = Element.getElementById('confirmDialogArea').getValue();
						var sStatus = "DENIED";
						that.onActionBtnPress(sComments, sStatus);
						oApproveDialog.close();
					}
				}),
				endButton: new Button({
					text: "Cancel",
					press: function () {
						oApproveDialog.close();
					}
				}),
				afterClose: function () {
					oApproveDialog.destroy();
				}
			});
			oApproveDialog.open();
		},
		onActionBtnPress: function (sComments, sStatus) {
			BusyIndicator.show();
			//	var sRequestID = this.getView().getModel("SalesPriceLocalMDL").getProperty("/ReqNo");
			var aRowBinding = this.getView().byId("S1Table2");
			var sRequestID = aRowBinding.getSelectedItem().getBindingContext().getObject().ZspmReq;
			var sActionPayload;

			sActionPayload = {
				"ApprStatus": sStatus,
				"ZspmReq": sRequestID,
				"ApprComments": sComments,
				"Message": "",
				"Flag": ""
			};

			var oActionPostModel = this.getOwnerComponent().getModel();
			var oDataResponce, sMessage;
			sMessage = "";
			oActionPostModel.create("/Approver_ResponseSet",
				sActionPayload, {
					success: function (oData,
						response) {
						// everything is OK
						BusyIndicator.hide();
						oDataResponce = response;
						if (oDataResponce.statusCode === "201") {
							if (oData.Flag !== "S") {
								sMessage = oData.Message;
								//sap.m.MessageToast.show(sMessage);
								var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
								MessageBox.information(
									sMessage, {
										styleClass: bCompact ? "sapUiSizeCompact" : ""
									}
								);
							} else {
								sMessage = sStatus;
								MessageToast.show(sMessage);
								//that.getRouter().navTo("worklist");
								that.onrebindTable();
							}

						}

					},

					error: function (err) {
						BusyIndicator.hide();
						//	var responseText = JSON.parse(err.responseText).error.innererror.errordetails[0].message;
						MessageBox.show(err.message, {
							styleClass: "sapUiSizeCompact",
							icon: MessageBox.Icon.ERROR,
							title: "Error",
							actions: [MessageBox.Action.OK]
						});
					}
				});
		},

		/**
		 * Event handler when a table item gets pressed
		 * @param {sap.ui.base.Event} oEvent the table selectionChange event
		 * @public
		 */
		onPress: function (oEvent) {
			// The source is the list item that got pressed
			this._showObject(oEvent.getSource());
		},

		onSearch1: function (oEvent) {
			if (oEvent.getParameters().refreshButtonPressed) {
				// Search field's 'refresh' button has been pressed.
				// This is visible if you select any master list item.
				// In this case no new search is triggered, we only
				// refresh the list binding.
				this.onRefresh();
			} else {
				var aTableSearchState = [];
				var sQuery = oEvent.getParameter("query");

				if (sQuery && sQuery.length > 0) {
					aTableSearchState = [new Filter("ZspmReq", FilterOperator.Contains, sQuery)];
				}
				this._applySearch(aTableSearchState);
			}

		},

		/**
		 * Event handler for refresh event. Keeps filter, sort
		 * and group settings and refreshes the list binding.
		 * @public
		 */
		onRefresh: function () {
			var oTable = this.byId("table");
			oTable.getBinding("items").refresh();
		},

		/* =========================================================== */
		/* internal methods                                            */
		/* =========================================================== */

		/**
		 * Shows the selected item on the object page
		 * On phones a additional history entry is created
		 * @param {sap.m.ObjectListItem} oItem selected Item
		 * @private
		 */
		_showObject: function (oItem) {
			this.getRouter().navTo("object", {
				objectId: oItem.getBindingContext().getProperty("ZspmReq")
			});
		},

		/**
		 * Internal helper method to apply both filter and search state together on the list binding
		 * @param {sap.ui.model.Filter[]} aTableSearchState An array of filters for the search
		 * @private
		 */
		_applySearch: function (aTableSearchState) {
			var oTable = this.byId("table"),
				oViewModel = this.getModel("worklistView");
			oTable.getBinding("items").filter(aTableSearchState, "Application");
			// changes the noDataText of the list in case there are no filter results
			if (aTableSearchState.length !== 0) {
				oViewModel.setProperty("/tableNoDataText", this.getResourceBundle().getText("worklistNoDataWithSearchText"));
			}
		}

	});
});