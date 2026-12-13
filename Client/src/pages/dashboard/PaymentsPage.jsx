import PaymentWorkspace from "../../components/payments/PaymentWorkspace";

import useAuthStore from "../../store/useAuthStore";

const PaymentsPage = () => {
  const user = useAuthStore((state) => state.user);

  if (!user || !["owner", "staff"].includes(user.role)) {
    return null;
  }

  return (
    <PaymentWorkspace
      key={`${user.id}-${user.role}`}
      userId={user.id}
      isOwner={user.role === "owner"}
    />
  );
};

export default PaymentsPage;