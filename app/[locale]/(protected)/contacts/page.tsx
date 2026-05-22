"use client";

import React, { useState, useEffect } from "react";
import { Search, Plus, Mail, Phone, Building2, Tag, Trash2, Loader2, User, XCircle } from "lucide-react";
import { toast } from "sonner";

interface Contact {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  company: string;
  contact_type: string;
  visibility: string;
  tags: string[];
}

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    company: "",
    contactType: "client",
    visibility: "private"
  });

  const fetchContacts = async () => {
    try {
      setIsLoading(true);
      const res = await fetch(`http://localhost:5000/api/v1/contacts?search=${encodeURIComponent(search)}`);
      const data = await res.json();
      setContacts(data.data || []);
    } catch (error) {
      toast.error("Failed to load contacts");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, [search]);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this contact?")) return;
    try {
      const res = await fetch(`http://localhost:5000/api/v1/contacts/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success("Contact deleted");
        fetchContacts();
      } else {
        toast.error("Failed to delete contact");
      }
    } catch (error) {
      toast.error("An error occurred");
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch(`http://localhost:5000/api/v1/contacts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        toast.success("Contact created successfully!");
        setIsModalOpen(false);
        setFormData({ firstName: "", lastName: "", email: "", phone: "", company: "", contactType: "client", visibility: "private" });
        fetchContacts();
      } else {
        const errorData = await res.json();
        toast.error(errorData.message || "Failed to create contact");
      }
    } catch (error) {
      toast.error("An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] p-4 lg:p-8 bg-default-50/50">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-default-900 flex items-center gap-2">
              <User className="h-6 w-6 text-primary" />
              Contacts Directory
            </h1>
            <p className="text-sm text-default-500 font-medium mt-1">
              Manage your candidates, clients, and vendors.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-default-400" />
              <input
                type="text"
                placeholder="Search contacts..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-4 py-2 bg-white border border-default-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all w-64"
              />
            </div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-white font-bold text-sm rounded-xl transition-all shadow-sm"
            >
              <Plus className="h-4 w-4" />
              Add Contact
            </button>
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-default-50/80 text-default-500 text-xs uppercase font-bold border-b">
                <tr>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Contact Info</th>
                  <th className="px-6 py-4">Company</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-default-100">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center">
                      <Loader2 className="h-6 w-6 animate-spin text-primary mx-auto mb-2" />
                      <p className="text-default-500 font-medium">Loading contacts...</p>
                    </td>
                  </tr>
                ) : contacts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-default-500 font-medium">
                      No contacts found.
                    </td>
                  </tr>
                ) : (
                  contacts.map((contact) => (
                    <tr key={contact.id} className="hover:bg-default-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-bold text-default-900">{contact.first_name} {contact.last_name}</div>
                        <div className="text-xs text-default-500 mt-0.5 flex items-center gap-1">
                          <Tag className="h-3 w-3" />
                          {contact.visibility}
                        </div>
                      </td>
                      <td className="px-6 py-4 space-y-1">
                        <div className="flex items-center gap-2 text-default-600">
                          <Mail className="h-3.5 w-3.5" /> {contact.email}
                        </div>
                        {contact.phone && (
                          <div className="flex items-center gap-2 text-default-600">
                            <Phone className="h-3.5 w-3.5" /> {contact.phone}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {contact.company ? (
                          <div className="flex items-center gap-2 text-default-700 font-medium">
                            <Building2 className="h-4 w-4 text-default-400" />
                            {contact.company}
                          </div>
                        ) : (
                          <span className="text-default-400">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-blue-100 text-blue-700">
                          {contact.contact_type}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button onClick={() => handleDelete(contact.id)} className="p-2 text-default-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Create Contact Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              <div className="border-b px-6 py-4 flex justify-between items-center bg-default-50/50">
                <h3 className="font-extrabold text-default-900">Add New Contact</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-default-400 hover:text-default-600">
                  <XCircle className="h-5 w-5" />
                </button>
              </div>
              <form onSubmit={handleCreate} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-default-700 uppercase">First Name</label>
                    <input type="text" value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} className="w-full border rounded-xl px-3 py-2 text-sm outline-none focus:border-primary" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-default-700 uppercase">Last Name</label>
                    <input type="text" value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} className="w-full border rounded-xl px-3 py-2 text-sm outline-none focus:border-primary" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-default-700 uppercase">Email *</label>
                    <input type="email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full border rounded-xl px-3 py-2 text-sm outline-none focus:border-primary" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-default-700 uppercase">Phone</label>
                    <input type="text" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full border rounded-xl px-3 py-2 text-sm outline-none focus:border-primary" />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-default-700 uppercase">Company</label>
                  <input type="text" value={formData.company} onChange={e => setFormData({...formData, company: e.target.value})} className="w-full border rounded-xl px-3 py-2 text-sm outline-none focus:border-primary" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-default-700 uppercase">Type</label>
                    <select value={formData.contactType} onChange={e => setFormData({...formData, contactType: e.target.value})} className="w-full border rounded-xl px-3 py-2 text-sm outline-none focus:border-primary bg-white">
                      <option value="client">Client</option>
                      <option value="vendor">Vendor</option>
                      <option value="candidate">Candidate</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-default-700 uppercase">Visibility</label>
                    <select value={formData.visibility} onChange={e => setFormData({...formData, visibility: e.target.value})} className="w-full border rounded-xl px-3 py-2 text-sm outline-none focus:border-primary bg-white">
                      <option value="private">Private</option>
                      <option value="team">Team</option>
                      <option value="public">Public (Org)</option>
                    </select>
                  </div>
                </div>
                <div className="pt-4 flex justify-end gap-3 border-t mt-6">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 font-bold text-sm text-default-600 hover:bg-default-100 rounded-xl transition-colors">
                    Cancel
                  </button>
                  <button type="submit" disabled={isSubmitting} className="flex items-center gap-2 px-6 py-2 bg-primary hover:bg-primary/90 text-white font-bold text-sm rounded-xl transition-colors disabled:opacity-50">
                    {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    Save Contact
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
