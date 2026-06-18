import API_BASE from "../config";

export const generateInvoice = async (order, settings = {}, action = 'download') => {
   console.log("Starting themed invoice generation...");

   try {
      if (!order) throw new Error("Order data is missing");

      // Generate the URL for the selected order invoice HTML
      const url = `${API_BASE}/api/orders/invoice/${order.id}/html${action === 'download' ? '?download=true' : ''}`;
      
      // Open the themed HTML invoice page in a new window/tab
      window.open(url, '_blank');
   } catch (error) {
      console.error("Invoice System Error:", error);
      throw error;
   }
};

