import React, { useState } from "react";
import axios from "axios";
import { API_URL } from "../api/vendorApi";
import { Upload, User, Phone, MapPin, DollarSign, FileText, CheckCircle } from 'lucide-react';

interface FormData {
  vendor_name: string;
  vendor_contact_number: string;
  vendor_address: string;
  total_amount: string;
  status: string;
  vendor_bill: File | null;
}

function VendorForm() {
  const [formData, setFormData] = useState<FormData>({
    vendor_name: "",
    vendor_contact_number: "",
    vendor_address: "",
    total_amount: "",
    status: "Partial",
    vendor_bill: null,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, files } = e.target as HTMLInputElement;
    if (name === "vendor_bill" && files) {
      setFormData({ ...formData, vendor_bill: files[0] });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const data = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== null) data.append(key, value);
      });
      await axios.post(`${API_URL}/api/vendors`, data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setSubmitSuccess(true);
      setFormData({
        vendor_name: "",
        vendor_contact_number: "",
        vendor_address: "",
        total_amount: "",
        status: "Partial",
        vendor_bill: null,
      });
      console.error('Error adding vendor:', error);
      if (error.code === 'ERR_NETWORK') {
        alert('Unable to connect to server. Please check if the backend is running.');
      } else {
        alert('Error adding vendor. Please try again.');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Paid': return 'bg-green-100 text-green-800 border-green-200';
      case 'Pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Partial': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="px-6 py-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">Add New Vendor</h2>
        <p className="text-sm text-gray-600 mt-1">Fill in the vendor details below</p>
      </div>

      {submitSuccess && (
        <div className="mx-6 mt-4 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center space-x-2">
          <CheckCircle className="w-5 h-5 text-green-600" />
          <span className="text-green-800 font-medium">Vendor added successfully!</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <User className="w-4 h-4 inline mr-2" />
              Vendor Name
            </label>
            <input
              type="text"
              name="vendor_name"
              placeholder="Enter vendor name"
              value={formData.vendor_name}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Phone className="w-4 h-4 inline mr-2" />
              Contact Number
            </label>
            <input
              type="text"
              name="vendor_contact_number"
              placeholder="Enter contact number"
              value={formData.vendor_contact_number}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <MapPin className="w-4 h-4 inline mr-2" />
            Address
          </label>
          <input
            type="text"
            name="vendor_address"
            placeholder="Enter vendor address"
            value={formData.vendor_address}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <DollarSign className="w-4 h-4 inline mr-2" />
              Total Amount
            </label>
            <input
              type="number"
              name="total_amount"
              placeholder="0.00"
              value={formData.total_amount}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            >
              <option value="Partial">Partial</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
            </select>
            <div className="mt-2">
              <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(formData.status)}`}>
                {formData.status}
              </span>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <FileText className="w-4 h-4 inline mr-2" />
            Vendor Bill
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <input
              type="file"
              name="vendor_bill"
              onChange={handleChange}
              className="hidden"
              id="file-upload"
            />
            <label
              htmlFor="file-upload"
              className="cursor-pointer text-blue-600 hover:text-blue-700 font-medium"
            >
              Click to upload
            </label>
            <p className="text-gray-500 text-sm mt-1">or drag and drop</p>
            {formData.vendor_bill && (
              <p className="text-green-600 text-sm mt-2 font-medium">
                Selected: {formData.vendor_bill.name}
              </p>
            )}
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Adding Vendor...' : 'Add Vendor'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default VendorForm;
